import asyncio
import json
import time
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from database import get_db
from auth import get_current_user
from schemas import GroupCreate, GroupOut, GroupConversationOut, SendMessageRequest
import models

router = APIRouter(prefix="/api/groups", tags=["groups"])


def _group_out(group: models.Group) -> GroupOut:
    return GroupOut(
        id=group.id,
        name=group.name,
        invite_code=group.invite_code,
        owner_id=group.owner_id,
        created_at=group.created_at,
        member_count=len(group.members),
    )


@router.post("", response_model=GroupOut, status_code=201)
async def create_group(
    body: GroupCreate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    group = models.Group(name=body.name, owner_id=current_user.id)
    db.add(group)
    await db.flush()  # get the id

    # Add creator as member
    member = models.GroupMember(group_id=group.id, user_id=current_user.id)
    db.add(member)

    # Create default conversation
    conv = models.GroupConversation(group_id=group.id, title=f"{body.name} Chat")
    db.add(conv)

    await db.commit()
    await db.refresh(group)

    result = await db.execute(
        select(models.Group)
        .where(models.Group.id == group.id)
        .options(selectinload(models.Group.members))
    )
    return _group_out(result.scalar_one())


@router.get("", response_model=list[GroupOut])
async def list_groups(
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Group)
        .join(models.GroupMember, models.GroupMember.group_id == models.Group.id)
        .where(models.GroupMember.user_id == current_user.id)
        .options(selectinload(models.Group.members))
    )
    return [_group_out(g) for g in result.scalars().unique().all()]


@router.post("/join/{invite_code}", response_model=GroupOut)
async def join_group(
    invite_code: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Group)
        .where(models.Group.invite_code == invite_code)
        .options(selectinload(models.Group.members))
    )
    group = result.scalar_one_or_none()
    if not group:
        raise HTTPException(status_code=404, detail="Invalid invite code")

    already = any(m.user_id == current_user.id for m in group.members)
    if not already:
        member = models.GroupMember(group_id=group.id, user_id=current_user.id)
        db.add(member)
        await db.commit()
        await db.refresh(group)

    result2 = await db.execute(
        select(models.Group)
        .where(models.Group.id == group.id)
        .options(selectinload(models.Group.members))
    )
    return _group_out(result2.scalar_one())


@router.get("/{group_id}/conversations", response_model=list[GroupConversationOut])
async def list_group_conversations(
    group_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await _assert_member(group_id, current_user.id, db)
    result = await db.execute(
        select(models.GroupConversation)
        .where(models.GroupConversation.group_id == group_id)
        .options(selectinload(models.GroupConversation.messages))
        .order_by(models.GroupConversation.created_at.desc())
    )
    return result.scalars().all()


@router.post("/{group_id}/conversations/{conv_id}/stream")
async def stream_group_message(
    group_id: str,
    conv_id: str,
    body: SendMessageRequest,
    request: Request,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """SSE stream for group chat — similar to personal chat but saves to group messages."""
    await _assert_member(group_id, current_user.id, db)

    result = await db.execute(
        select(models.GroupConversation).where(
            models.GroupConversation.id == conv_id,
            models.GroupConversation.group_id == group_id,
        )
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    ts = int(time.time() * 1000)
    user_msg = models.GroupMessage(
        conversation_id=conv_id,
        user_id=current_user.id,
        type="user",
        content=body.content,
        timestamp=ts,
    )
    db.add(user_msg)
    await db.commit()
    await db.refresh(user_msg)

    # Load user's AI providers
    from encryption import decrypt_api_key
    from routes.messages import _build_provider, _sse
    from ai.orchestrator import run_orchestration

    prov_result = await db.execute(
        select(models.AIProvider)
        .where(models.AIProvider.user_id == current_user.id, models.AIProvider.is_active == True)
    )
    db_providers = prov_result.scalars().all()
    providers = {}
    for p in db_providers:
        try:
            providers[p.name] = _build_provider(p)
        except Exception:
            pass

    language = body.language or "en"

    async def event_generator():
        yield _sse({"type": "user_message", "message_id": user_msg.id, "content": user_msg.content, "timestamp": user_msg.timestamp})

        if not providers:
            yield _sse({"type": "error", "content": "No AI providers configured."})
            return

        queue: asyncio.Queue = asyncio.Queue()
        ai_message_ids: dict[str, str] = {}
        accumulated_text: dict[str, str] = {}

        async def on_step_start(ai_name: str, role: str):
            ai_msg = models.GroupMessage(
                conversation_id=conv_id,
                type="ai",
                ai_name=ai_name,
                ai_role=role,
                content="",
                timestamp=int(time.time() * 1000),
            )
            db.add(ai_msg)
            await db.commit()
            await db.refresh(ai_msg)
            ai_message_ids[ai_name] = ai_msg.id
            await queue.put({"type": "step_start", "ai_name": ai_name, "role": role, "message_id": ai_msg.id})

        async def on_chunk(ai_name: str, role: str, chunk: str):
            accumulated_text[ai_name] = accumulated_text.get(ai_name, "") + chunk
            await queue.put({"type": "chunk", "ai_name": ai_name, "role": role, "content": chunk})

        async def on_step_done(ai_name: str):
            msg_id = ai_message_ids.get(ai_name)
            if msg_id and ai_name in accumulated_text:
                res = await db.execute(select(models.GroupMessage).where(models.GroupMessage.id == msg_id))
                ai_msg = res.scalar_one_or_none()
                if ai_msg:
                    ai_msg.content = accumulated_text[ai_name]
                    await db.commit()
            await queue.put({"type": "step_done", "ai_name": ai_name, "message_id": msg_id})

        async def orchestrate():
            try:
                await run_orchestration(
                    user_input=body.content,
                    language=language,
                    providers=providers,
                    on_chunk=on_chunk,
                    on_step_start=on_step_start,
                    on_step_done=on_step_done,
                )
            except Exception as e:
                await queue.put({"type": "error", "content": str(e)})
            finally:
                await queue.put(None)

        task = asyncio.create_task(orchestrate())
        while True:
            if await request.is_disconnected():
                task.cancel()
                break
            try:
                item = await asyncio.wait_for(queue.get(), timeout=0.1)
            except asyncio.TimeoutError:
                yield ": keepalive\n\n"
                continue
            if item is None:
                break
            yield _sse(item)
        yield _sse({"type": "done"})

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


async def _assert_member(group_id: str, user_id: str, db: AsyncSession):
    result = await db.execute(
        select(models.GroupMember).where(
            models.GroupMember.group_id == group_id,
            models.GroupMember.user_id == user_id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=403, detail="Not a member of this group")
