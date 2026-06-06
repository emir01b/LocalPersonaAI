"""
crud.py - Data access layer for LocalPersona AI.

Contains all Create/Read/Update/Delete operations for models, characters,
chats, and messages. Each function receives an aiosqlite connection and
raises fastapi.HTTPException on validation or not-found errors.
"""

import os
import aiosqlite
from fastapi import HTTPException
from .schemas import ModelCreate, ModelUpdate, CharacterCreate, CharacterUpdate, ChatCreate
from .mappers import row_to_model, row_to_character, row_to_chat, row_to_message


# ═══════════════════════════════════════════════════════════════════════════════
# Models CRUD
# ═══════════════════════════════════════════════════════════════════════════════

async def get_models(db: aiosqlite.Connection) -> list[dict]:
    """Return all registered LLM models."""
    cursor = await db.execute("SELECT * FROM models ORDER BY id DESC")
    rows = await cursor.fetchall()
    return [row_to_model(row) for row in rows]


async def get_model(db: aiosqlite.Connection, model_id: int) -> dict:
    """Return a single model by ID, or raise 404."""
    cursor = await db.execute("SELECT * FROM models WHERE id = ?", (model_id,))
    row = await cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Model not found")
    return row_to_model(row)


async def create_model(db: aiosqlite.Connection, model: ModelCreate) -> dict:
    """
    Insert a new model after validating the GGUF file exists on disk.
    Returns the newly created model dict.
    """
    if not os.path.exists(model.file_path):
        raise HTTPException(
            status_code=400,
            detail=f"GGUF file not found at path: {model.file_path}"
        )

    cursor = await db.execute(
        """
        INSERT INTO models (name, file_path, description, context_length,
                            gpu_layers, temperature, chat_format, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            model.name,
            model.file_path,
            model.description,
            model.context_length,
            model.gpu_layers,
            model.temperature,
            model.chat_format,
            model.is_active,
        ),
    )
    await db.commit()
    return await get_model(db, cursor.lastrowid)


async def update_model(db: aiosqlite.Connection, model_id: int, model: ModelUpdate) -> dict:
    """
    Partially update a model. Only non-None fields are written.
    Raises 404 if the model does not exist.
    """
    existing = await get_model(db, model_id)  # raises 404 if missing

    update_data = model.model_dump(exclude_unset=True)
    if not update_data:
        return existing

    # If file_path is being changed, validate the new path exists
    if "file_path" in update_data and not os.path.exists(update_data["file_path"]):
        raise HTTPException(
            status_code=400,
            detail=f"GGUF file not found at path: {update_data['file_path']}"
        )

    set_clauses = ", ".join(f"{key} = ?" for key in update_data)
    values = list(update_data.values())
    values.append(model_id)

    await db.execute(
        f"UPDATE models SET {set_clauses}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        values,
    )
    await db.commit()
    return await get_model(db, model_id)


async def delete_model(db: aiosqlite.Connection, model_id: int) -> dict:
    """
    Delete a model by ID.
    Refuses with 409 if any character still references this model.
    Raises 404 if the model does not exist.
    """
    existing = await get_model(db, model_id)  # raises 404 if missing

    # Check for characters referencing this model
    cursor = await db.execute(
        "SELECT COUNT(*) as cnt FROM characters WHERE model_id = ?", (model_id,)
    )
    row = await cursor.fetchone()
    if row["cnt"] > 0:
        raise HTTPException(
            status_code=409,
            detail="Model is in use by characters"
        )

    await db.execute("DELETE FROM models WHERE id = ?", (model_id,))
    await db.commit()
    return existing


# ═══════════════════════════════════════════════════════════════════════════════
# Characters CRUD
# ═══════════════════════════════════════════════════════════════════════════════

async def get_characters(db: aiosqlite.Connection) -> list[dict]:
    """Return all characters."""
    cursor = await db.execute("SELECT * FROM characters ORDER BY id DESC")
    rows = await cursor.fetchall()
    return [row_to_character(row) for row in rows]


async def get_character(db: aiosqlite.Connection, char_id: int) -> dict:
    """Return a single character by ID, or raise 404."""
    cursor = await db.execute("SELECT * FROM characters WHERE id = ?", (char_id,))
    row = await cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Character not found")
    return row_to_character(row)


async def create_character(db: aiosqlite.Connection, char: CharacterCreate) -> dict:
    """
    Insert a new character after verifying the referenced model exists.
    Returns the newly created character dict.
    """
    # Verify the model_id exists (raises 404 if not)
    await get_model(db, char.model_id)

    cursor = await db.execute(
        """
        INSERT INTO characters (name, description, system_prompt, avatar_path, model_id)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            char.name,
            char.description,
            char.system_prompt,
            char.avatar_path,
            char.model_id,
        ),
    )
    await db.commit()
    return await get_character(db, cursor.lastrowid)


async def update_character(db: aiosqlite.Connection, char_id: int, char: CharacterUpdate) -> dict:
    """
    Partially update a character. Only non-None fields are written.
    Raises 404 if the character does not exist.
    """
    existing = await get_character(db, char_id)  # raises 404 if missing

    update_data = char.model_dump(exclude_unset=True)
    if not update_data:
        return existing

    # If model_id is being changed, verify the new model exists
    if "model_id" in update_data:
        await get_model(db, update_data["model_id"])

    set_clauses = ", ".join(f"{key} = ?" for key in update_data)
    values = list(update_data.values())
    values.append(char_id)

    await db.execute(
        f"UPDATE characters SET {set_clauses}, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        values,
    )
    await db.commit()
    return await get_character(db, char_id)


async def delete_character(db: aiosqlite.Connection, char_id: int) -> dict:
    """
    Delete a character by ID. Cascade will remove associated chats and messages.
    Raises 404 if the character does not exist.
    """
    existing = await get_character(db, char_id)  # raises 404 if missing
    await db.execute("DELETE FROM characters WHERE id = ?", (char_id,))
    await db.commit()
    return existing


# ═══════════════════════════════════════════════════════════════════════════════
# Chats CRUD
# ═══════════════════════════════════════════════════════════════════════════════

async def get_chats(db: aiosqlite.Connection, character_id: int | None = None) -> list[dict]:
    """Return all chats, optionally filtered by character_id."""
    if character_id is not None:
        cursor = await db.execute(
            "SELECT * FROM chats WHERE character_id = ? ORDER BY id DESC",
            (character_id,),
        )
    else:
        cursor = await db.execute("SELECT * FROM chats ORDER BY id DESC")
    rows = await cursor.fetchall()
    return [row_to_chat(row) for row in rows]


async def get_chat(db: aiosqlite.Connection, chat_id: int) -> dict:
    """Return a single chat by ID, or raise 404."""
    cursor = await db.execute("SELECT * FROM chats WHERE id = ?", (chat_id,))
    row = await cursor.fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Chat not found")
    return row_to_chat(row)


async def create_chat(db: aiosqlite.Connection, chat: ChatCreate) -> dict:
    """
    Insert a new chat session after verifying the referenced character exists.
    Returns the newly created chat dict.
    """
    await get_character(db, chat.character_id)  # raises 404 if missing

    cursor = await db.execute(
        "INSERT INTO chats (character_id, title) VALUES (?, ?)",
        (chat.character_id, chat.title),
    )
    await db.commit()
    return await get_chat(db, cursor.lastrowid)


async def delete_chat(db: aiosqlite.Connection, chat_id: int) -> dict:
    """
    Delete a chat by ID. Cascade will remove all associated messages.
    Raises 404 if the chat does not exist.
    """
    existing = await get_chat(db, chat_id)  # raises 404 if missing
    await db.execute("DELETE FROM chats WHERE id = ?", (chat_id,))
    await db.commit()
    return existing


async def get_chat_messages(db: aiosqlite.Connection, chat_id: int) -> list[dict]:
    """Return all messages for a given chat, ordered chronologically."""
    await get_chat(db, chat_id)  # raises 404 if chat doesn't exist
    cursor = await db.execute(
        "SELECT * FROM messages WHERE chat_id = ? ORDER BY id ASC",
        (chat_id,),
    )
    rows = await cursor.fetchall()
    return [row_to_message(row) for row in rows]


async def create_message(db: aiosqlite.Connection, chat_id: int, role: str, content: str) -> dict:
    """
    Insert a new message into a chat.
    Returns the newly created message dict.
    """
    cursor = await db.execute(
        "INSERT INTO messages (chat_id, role, content) VALUES (?, ?, ?)",
        (chat_id, role, content),
    )
    await db.commit()

    msg_cursor = await db.execute("SELECT * FROM messages WHERE id = ?", (cursor.lastrowid,))
    row = await msg_cursor.fetchone()
    return row_to_message(row)
