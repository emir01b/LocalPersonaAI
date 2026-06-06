"""
characters_router.py - API endpoints for managing AI characters.

Prefix: /api/characters
"""

from fastapi import APIRouter
from ..database import get_db
from ..schemas import CharacterCreate, CharacterUpdate, CharacterResponse
from .. import crud

router = APIRouter(prefix="/api/characters", tags=["characters"])


@router.get("", response_model=list[CharacterResponse])
async def list_characters():
    """Return all characters."""
    async with get_db() as db:
        characters = await crud.get_characters(db)
        return characters


@router.post("", response_model=CharacterResponse, status_code=201)
async def create_character(char: CharacterCreate):
    """Create a new character. The referenced model_id must exist."""
    async with get_db() as db:
        created = await crud.create_character(db, char)
        return created


@router.put("/{character_id}", response_model=CharacterResponse)
async def update_character(character_id: int, char: CharacterUpdate):
    """Partially update an existing character."""
    async with get_db() as db:
        updated = await crud.update_character(db, character_id, char)
        return updated


@router.delete("/{character_id}", response_model=CharacterResponse)
async def delete_character(character_id: int):
    """
    Delete a character by ID.
    All associated chats and messages are cascade-deleted automatically.
    """
    async with get_db() as db:
        deleted = await crud.delete_character(db, character_id)
        return deleted
