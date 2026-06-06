"""
mappers.py - Utility functions that convert aiosqlite.Row objects into plain dicts.

Each mapper extracts the exact columns expected by the corresponding Pydantic
response model, converting values to appropriate Python types where necessary
(e.g. timestamps to strings, booleans).
"""

import aiosqlite


def row_to_model(row: aiosqlite.Row) -> dict:
    """Convert an aiosqlite Row from the models table to a dict."""
    return {
        "id": row["id"],
        "name": row["name"],
        "file_path": row["file_path"],
        "description": row["description"],
        "context_length": row["context_length"],
        "gpu_layers": row["gpu_layers"],
        "temperature": row["temperature"],
        "chat_format": row["chat_format"],
        "is_active": bool(row["is_active"]),
        "created_at": str(row["created_at"]),
        "updated_at": str(row["updated_at"]),
    }


def row_to_character(row: aiosqlite.Row) -> dict:
    """Convert an aiosqlite Row from the characters table to a dict."""
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "system_prompt": row["system_prompt"],
        "avatar_path": row["avatar_path"],
        "model_id": row["model_id"],
        "created_at": str(row["created_at"]),
        "updated_at": str(row["updated_at"]),
    }


def row_to_chat(row: aiosqlite.Row) -> dict:
    """Convert an aiosqlite Row from the chats table to a dict."""
    return {
        "id": row["id"],
        "character_id": row["character_id"],
        "title": row["title"],
        "created_at": str(row["created_at"]),
        "updated_at": str(row["updated_at"]),
    }


def row_to_message(row: aiosqlite.Row) -> dict:
    """Convert an aiosqlite Row from the messages table to a dict."""
    return {
        "id": row["id"],
        "chat_id": row["chat_id"],
        "role": row["role"],
        "content": row["content"],
        "created_at": str(row["created_at"]),
    }
