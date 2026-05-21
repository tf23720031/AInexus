from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from auth import get_current_user
from encryption import encrypt_api_key, decrypt_api_key
from schemas import AIProviderCreate, AIProviderUpdate, AIProviderOut
import models

router = APIRouter(prefix="/api/providers", tags=["ai-providers"])


def _to_out(p: models.AIProvider) -> AIProviderOut:
    return AIProviderOut(
        id=p.id,
        name=p.name,
        base_url=p.base_url,
        model=p.model,
        is_active=p.is_active,
        has_key=bool(p.encrypted_api_key),
    )


@router.get("", response_model=list[AIProviderOut])
async def list_providers(
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.AIProvider).where(models.AIProvider.user_id == current_user.id)
    )
    return [_to_out(p) for p in result.scalars().all()]


@router.post("", response_model=AIProviderOut, status_code=201)
async def add_provider(
    body: AIProviderCreate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Replace existing provider of same name if exists
    result = await db.execute(
        select(models.AIProvider).where(
            models.AIProvider.user_id == current_user.id,
            models.AIProvider.name == body.name,
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        existing.encrypted_api_key = encrypt_api_key(body.api_key)
        existing.base_url = body.base_url
        existing.model = body.model
        existing.is_active = True
        await db.commit()
        await db.refresh(existing)
        return _to_out(existing)

    provider = models.AIProvider(
        user_id=current_user.id,
        name=body.name,
        encrypted_api_key=encrypt_api_key(body.api_key),
        base_url=body.base_url,
        model=body.model,
    )
    db.add(provider)
    await db.commit()
    await db.refresh(provider)
    return _to_out(provider)


@router.patch("/{provider_id}", response_model=AIProviderOut)
async def update_provider(
    provider_id: str,
    body: AIProviderUpdate,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.AIProvider).where(
            models.AIProvider.id == provider_id,
            models.AIProvider.user_id == current_user.id,
        )
    )
    provider = result.scalar_one_or_none()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    if body.api_key is not None:
        provider.encrypted_api_key = encrypt_api_key(body.api_key)
    if body.base_url is not None:
        provider.base_url = body.base_url
    if body.model is not None:
        provider.model = body.model
    if body.is_active is not None:
        provider.is_active = body.is_active

    await db.commit()
    await db.refresh(provider)
    return _to_out(provider)


@router.delete("/{provider_id}", status_code=204)
async def delete_provider(
    provider_id: str,
    current_user: models.User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(models.AIProvider).where(
            models.AIProvider.id == provider_id,
            models.AIProvider.user_id == current_user.id,
        )
    )
    provider = result.scalar_one_or_none()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    await db.delete(provider)
    await db.commit()
