"""
schemas.py - Pydantic v2 models for request validation and response serialization.

All response models use `from_attributes=True` to support construction from
aiosqlite Row objects (via intermediate dicts).
"""

from pydantic import BaseModel, ConfigDict


# ═══════════════════════════════════════════════════════════════════════════════
# Model schemas
# ═══════════════════════════════════════════════════════════════════════════════

class ModelCreate(BaseModel):
    """Schema for creating a new LLM model entry."""
    name: str
    file_path: str
    description: str | None = None
    context_length: int = 4096
    gpu_layers: int = 0
    temperature: float = 0.7
    chat_format: str = "chatml"
    is_active: bool = True


class ModelUpdate(BaseModel):
    """Schema for partially updating an LLM model entry. All fields optional."""
    name: str | None = None
    file_path: str | None = None
    description: str | None = None
    context_length: int | None = None
    gpu_layers: int | None = None
    temperature: float | None = None
    chat_format: str | None = None
    is_active: bool | None = None


class ModelResponse(BaseModel):
    """Schema for returning an LLM model entry."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    file_path: str
    description: str | None
    context_length: int
    gpu_layers: int
    temperature: float
    chat_format: str
    is_active: bool
    created_at: str
    updated_at: str


# ═══════════════════════════════════════════════════════════════════════════════
# Character schemas
# ═══════════════════════════════════════════════════════════════════════════════

class CharacterCreate(BaseModel):
    """Schema for creating a new character."""
    model_config = ConfigDict(protected_namespaces=())
    name: str
    description: str | None = None
    system_prompt: str
    avatar_path: str | None = None
    model_id: int


class CharacterUpdate(BaseModel):
    """Schema for partially updating a character. All fields optional."""
    model_config = ConfigDict(protected_namespaces=())
    name: str | None = None
    description: str | None = None
    system_prompt: str | None = None
    avatar_path: str | None = None
    model_id: int | None = None


class CharacterResponse(BaseModel):
    """Schema for returning a character entry."""
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())

    id: int
    name: str
    description: str | None
    system_prompt: str
    avatar_path: str | None
    model_id: int
    created_at: str
    updated_at: str


# ═══════════════════════════════════════════════════════════════════════════════
# Chat schemas
# ═══════════════════════════════════════════════════════════════════════════════

class ChatCreate(BaseModel):
    """Schema for creating a new chat session."""
    character_id: int
    title: str | None = None


class ChatResponse(BaseModel):
    """Schema for returning a chat session."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    character_id: int
    title: str | None
    created_at: str
    updated_at: str


# ═══════════════════════════════════════════════════════════════════════════════
# Message schemas
# ═══════════════════════════════════════════════════════════════════════════════

class MessageResponse(BaseModel):
    """Schema for returning a chat message."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    chat_id: int
    role: str
    content: str
    created_at: str


class SendMessageRequest(BaseModel):
    """Schema for sending a user message to a chat and receiving an AI reply."""
    chat_id: int
    content: str
