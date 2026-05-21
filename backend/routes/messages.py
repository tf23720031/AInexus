"""
SSE streaming route for AI message generation.
GET  /api/conversations/{id}/messages      — list messages
POST /api/conversations/{id}/messages      — send user message + start SSE stream
PATCH /api/conversations/{id}/messages/{msg_id} — edit message (branch)
DELETE /api/conversations/{id}/messages/{msg_id} — delete message
"""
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
from encryption import decrypt_api_key
from schemas import SendMessageRequest, EditMessageRequest, MessageOut
from ai.openai_provider import OpenAIProvider
from ai.claude_provider import ClaudeProvider
from ai.gemini_provider import GeminiProvider
from ai.deepseek_provider import DeepSeekProvider
from ai.orchestrator import run_orchestration
import models

router = APIRouter(prefix="/api/conversations", tags=["messages"])

AI_NAME_MAP = {
    "ChatGPT": "ChatGPT",
    "Claude": "Claude",
    "Gemini": "Gemini",
    "DeepSeek": "DeepSeek",
    "System": "System",
}


def _build_provider(db_provider: models.AIProvider):
    key = decrypt_api_key(db_provider.encrypted_api_key)
    name = db_provider.name
    model = db_provider.model or None
    if name == "ChatGPT":
        return OpenAIProvider(key, model=model or "gpt-4o-mini")
    if name == "Claude":
        return ClaudeProvider(key, model=model or "claude-3-5-haiku-20241022")
    if name == "Gemini":
        return GeminiProvider(key, model=model or "gemini-1.5-flash")
    if name == "DeepSeek":
        return DeepSeekProvider(key, model=model or "deepseek-chat")
    # custom / OpenAI-compatible
    return OpenAIProvider(key, model=model or "gpt-4o-mini", base_url=db_provider.base_url or "https://api.openai.com/v1")


@router.get("/{conv_id}/messages", response_model=list[MessageOut])
async def list_messages(
    conv_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    conv = await _get_conv(conv_id, current_user.id, db)
    result = await db.execute(
        select(models.Message)
        .where(models.Message.conversation_id == conv_id, models.Message.is_invalidated == False)
        .order_by(models.Message.timestamp)
    )
    return result.scalars().all()


@router.post("/{conv_id}/messages/stream")
async def stream_message(
    conv_id: str,
    body: SendMessageRequest,
    request: Request,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    SSE endpoint. Saves the user message, then streams multi-AI responses.
    Each SSE event is JSON: { type, ai_name?, role?, content?, message_id? }
    """
    conv = await _get_conv(conv_id, current_user.id, db)

    # Save user message
    ts = int(time.time() * 1000)
    user_msg = models.Message(
        conversation_id=conv_id,
        type="user",
        content=body.content,
        timestamp=ts,
    )
    db.add(user_msg)
    conv.updated_at = ts
    if conv.title == "New Conversation" and body.content:
        conv.title = body.content[:40]
    await db.commit()
    await db.refresh(user_msg)

    # Load user's AI providers
    result = await db.execute(
        select(models.AIProvider)
        .where(models.AIProvider.user_id == current_user.id, models.AIProvider.is_active == True)
    )
    db_providers = result.scalars().all()
    providers = {}
    for p in db_providers:
        try:
            providers[p.name] = _build_provider(p)
        except Exception:
            pass

    language = body.language or "en"

    async def event_generator():
        # Emit user message saved event
        yield _sse({"type": "user_message", "message_id": user_msg.id, "content": user_msg.content, "timestamp": user_msg.timestamp})

        if not providers:
            yield _sse({"type": "error", "content": "No AI providers configured. Add your API keys in Settings."})
            return

        # Track per-AI message rows
        ai_message_ids: dict[str, str] = {}

        async def on_step_start(ai_name: str, role: str):
            if await request.is_disconnected():
                return
            # Create a DB row for this AI's message
            ai_msg = models.Message(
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
            yield_buf.append(_sse({"type": "step_start", "ai_name": ai_name, "role": role, "message_id": ai_msg.id}))

        async def on_chunk(ai_name: str, role: str, chunk: str):
            if await request.is_disconnected():
                return
            yield_buf.append(_sse({"type": "chunk", "ai_name": ai_name, "role": role, "content": chunk}))

        async def on_step_done(ai_name: str):
            msg_id = ai_message_ids.get(ai_name)
            if msg_id:
                # Flush accumulated content to DB
                result2 = await db.execute(select(models.Message).where(models.Message.id == msg_id))
                ai_msg = result2.scalar_one_or_none()
                if ai_msg:
                    # Gather all chunks from yield_buf that belong to this AI
                    # (content was streamed; we need the final text)
                    # We'll refetch from accumulated text - track via separate dict
                    pass
            yield_buf.append(_sse({"type": "step_done", "ai_name": ai_name, "message_id": msg_id}))

        yield_buf: list[str] = []

        # We need a different approach: use queues to decouple generation from SSE yield
        queue: asyncio.Queue = asyncio.Queue()

        async def on_step_start_q(ai_name: str, role: str):
            ai_msg = models.Message(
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

        accumulated_text: dict[str, str] = {}

        async def on_chunk_q(ai_name: str, role: str, chunk: str):
            accumulated_text[ai_name] = accumulated_text.get(ai_name, "") + chunk
            await queue.put({"type": "chunk", "ai_name": ai_name, "role": role, "content": chunk})

        async def on_step_done_q(ai_name: str):
            msg_id = ai_message_ids.get(ai_name)
            # Persist final text to DB
            if msg_id and ai_name in accumulated_text:
                result2 = await db.execute(select(models.Message).where(models.Message.id == msg_id))
                ai_msg = result2.scalar_one_or_none()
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
                    on_chunk=on_chunk_q,
                    on_step_start=on_step_start_q,
                    on_step_done=on_step_done_q,
                )
            except Exception as e:
                await queue.put({"type": "error", "content": str(e)})
            finally:
                await queue.put(None)  # sentinel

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
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.patch("/{conv_id}/messages/{msg_id}", response_model=MessageOut)
async def edit_message(
    conv_id: str,
    msg_id: str,
    body: EditMessageRequest,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Edit a user message. Invalidates all subsequent messages (branching)."""
    await _get_conv(conv_id, current_user.id, db)

    result = await db.execute(
        select(models.Message).where(
            models.Message.id == msg_id,
            models.Message.conversation_id == conv_id,
        )
    )
    msg = result.scalar_one_or_none()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    # Invalidate all subsequent messages
    result2 = await db.execute(
        select(models.Message).where(
            models.Message.conversation_id == conv_id,
            models.Message.timestamp > msg.timestamp,
        )
    )
    for subsequent in result2.scalars().all():
        subsequent.is_invalidated = True
        subsequent.branch_parent_id = msg_id

    msg.content = body.content
    msg.timestamp = int(time.time() * 1000)
    await db.commit()
    await db.refresh(msg)
    return msg


@router.delete("/{conv_id}/messages/{msg_id}", status_code=204)
async def delete_message(
    conv_id: str,
    msg_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await _get_conv(conv_id, current_user.id, db)
    result = await db.execute(
        select(models.Message).where(
            models.Message.id == msg_id,
            models.Message.conversation_id == conv_id,
        )
    )
    msg = result.scalar_one_or_none()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    await db.delete(msg)
    await db.commit()


async def _get_conv(conv_id: str, user_id: str, db: AsyncSession) -> models.Conversation:
    result = await db.execute(
        select(models.Conversation).where(
            models.Conversation.id == conv_id,
            models.Conversation.user_id == user_id,
        )
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


def _sse(data: dict) -> str:
    return f"data: {json.dumps(data, ensure_ascii=False)}\n\n"
