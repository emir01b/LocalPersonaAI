"""
database.py - Async SQLite database setup and initialization for LocalPersona AI.

Uses aiosqlite for non-blocking database operations.
Provides get_db() context manager for connection handling and init_db() for schema creation.
"""

import aiosqlite
import os
from contextlib import asynccontextmanager

# Path to the SQLite database file, stored alongside this module
DB_PATH = os.path.join(os.path.dirname(__file__), "localpersona.db")


@asynccontextmanager
async def get_db():
    """
    Async context manager that yields an aiosqlite connection.
    Enables foreign key enforcement on every connection and sets row_factory
    so query results can be accessed by column name.
    """
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA foreign_keys = ON")
    try:
        yield db
    finally:
        await db.close()


async def init_db():
    """
    Initialize the database schema.
    Creates all tables (models, characters, chats, messages) and
    triggers for automatic updated_at timestamp management.
    Idempotent — safe to call multiple times.
    """
    async with get_db() as db:
        # ── Models table ──────────────────────────────────────────────
        await db.execute("""
            CREATE TABLE IF NOT EXISTS models (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                file_path TEXT NOT NULL,
                description TEXT,
                context_length INTEGER DEFAULT 4096,
                gpu_layers INTEGER DEFAULT 0,
                temperature REAL DEFAULT 0.7,
                chat_format TEXT DEFAULT 'chatml',
                is_active BOOLEAN DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # ── Characters table ──────────────────────────────────────────
        await db.execute("""
            CREATE TABLE IF NOT EXISTS characters (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                system_prompt TEXT NOT NULL,
                avatar_path TEXT,
                model_id INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE RESTRICT
            )
        """)

        # ── Chats table ───────────────────────────────────────────────
        await db.execute("""
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                character_id INTEGER NOT NULL,
                title TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
            )
        """)

        # ── Messages table ────────────────────────────────────────────
        await db.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                chat_id INTEGER NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
            )
        """)

        # ── Triggers for updated_at ───────────────────────────────────
        await db.execute("""
            CREATE TRIGGER IF NOT EXISTS update_models_timestamp AFTER UPDATE ON models
            BEGIN
                UPDATE models SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
            END
        """)

        await db.execute("""
            CREATE TRIGGER IF NOT EXISTS update_characters_timestamp AFTER UPDATE ON characters
            BEGIN
                UPDATE characters SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
            END
        """)

        await db.execute("""
            CREATE TRIGGER IF NOT EXISTS update_chats_timestamp AFTER UPDATE ON chats
            BEGIN
                UPDATE chats SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
            END
        """)

        await db.commit()
