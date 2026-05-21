from pydantic import BaseModel, EmailStr
from typing import Optional


# Auth
class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    username: str


class UserOut(BaseModel):
    id: str
    email: str
    username: str
    created_at: int

    model_config = {"from_attributes": True}


# Conversations
class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"
    mode: Optional[str] = "code_debug"


class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    mode: Optional[str] = None


class MessageOut(BaseModel):
    id: str
    conversation_id: str
    type: str
    ai_name: Optional[str] = None
    ai_role: Optional[str] = None
    content: str
    timestamp: int
    is_invalidated: bool = False
    branch_parent_id: Optional[str] = None

    model_config = {"from_attributes": True}


class ConversationOut(BaseModel):
    id: str
    user_id: str
    title: str
    mode: str
    created_at: int
    updated_at: int
    messages: list[MessageOut] = []

    model_config = {"from_attributes": True}


# Messages
class SendMessageRequest(BaseModel):
    content: str
    language: Optional[str] = "en"


class EditMessageRequest(BaseModel):
    content: str


# AI Providers
class AIProviderCreate(BaseModel):
    name: str
    api_key: str
    base_url: Optional[str] = None
    model: Optional[str] = None


class AIProviderUpdate(BaseModel):
    api_key: Optional[str] = None
    base_url: Optional[str] = None
    model: Optional[str] = None
    is_active: Optional[bool] = None


class AIProviderOut(BaseModel):
    id: str
    name: str
    base_url: Optional[str] = None
    model: Optional[str] = None
    is_active: bool
    has_key: bool  # never expose the raw key

    model_config = {"from_attributes": True}


# Groups
class GroupCreate(BaseModel):
    name: str


class GroupOut(BaseModel):
    id: str
    name: str
    invite_code: str
    owner_id: str
    created_at: int
    member_count: int = 0

    model_config = {"from_attributes": True}


class GroupMessageOut(BaseModel):
    id: str
    conversation_id: str
    user_id: Optional[str] = None
    type: str
    ai_name: Optional[str] = None
    ai_role: Optional[str] = None
    content: str
    timestamp: int

    model_config = {"from_attributes": True}


class GroupConversationOut(BaseModel):
    id: str
    group_id: str
    title: str
    created_at: int
    messages: list[GroupMessageOut] = []

    model_config = {"from_attributes": True}
