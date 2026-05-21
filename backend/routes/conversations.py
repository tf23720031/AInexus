import time
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from database import get_db
from auth import get_current_user
from schemas import ConversationCreate, ConversationUpdate, ConversationOut
import models

router = APIRouter(prefix="/api/conversations", tags=["conversations"])


@router.get("", response_model=list[ConversationOut])
async def list_conversations(
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Conversation)
        .where(models.Conversation.user_id == current_user.id)
        .options(selectinload(models.Conversation.messages))
        .order_by(models.Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.post("", response_model=ConversationOut, status_code=201)
async def create_conversation(
    body: ConversationCreate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    conv = models.Conversation(
        user_id=current_user.id,
        title=body.title or "New Conversation",
        mode=body.mode or "code_debug",
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    # reload with messages (empty)
    result = await db.execute(
        select(models.Conversation)
        .where(models.Conversation.id == conv.id)
        .options(selectinload(models.Conversation.messages))
    )
    return result.scalar_one()


@router.get("/{conv_id}", response_model=ConversationOut)
async def get_conversation(
    conv_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Conversation)
        .where(models.Conversation.id == conv_id, models.Conversation.user_id == current_user.id)
        .options(selectinload(models.Conversation.messages))
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.patch("/{conv_id}", response_model=ConversationOut)
async def update_conversation(
    conv_id: str,
    body: ConversationUpdate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Conversation)
        .where(models.Conversation.id == conv_id, models.Conversation.user_id == current_user.id)
        .options(selectinload(models.Conversation.messages))
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if body.title is not None:
        conv.title = body.title
    if body.mode is not None:
        conv.mode = body.mode
    conv.updated_at = int(time.time() * 1000)
    await db.commit()
    await db.refresh(conv)
    return conv


@router.delete("/{conv_id}", status_code=204)
async def delete_conversation(
    conv_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.Conversation)
        .where(models.Conversation.id == conv_id, models.Conversation.user_id == current_user.id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.delete(conv)
    await db.commit()
