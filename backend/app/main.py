"""
main.py - FastAPI application entry point for LocalPersona AI.

Configures the app with CORS middleware, static file serving for uploads,
database initialization on startup, and all API routers.
"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import init_db
from .routers import models_router, characters_router, chats_router, upload_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle handler."""
    # Initialize the database schema on startup
    await init_db()

    # Ensure the uploads directory tree exists
    os.makedirs(
        os.path.join(os.path.dirname(__file__), "uploads", "avatars"),
        exist_ok=True,
    )
    yield


app = FastAPI(
    title="LocalPersona AI",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

# ── CORS configuration ───────────────────────────────────────────────────────
# Allow the Vite dev server origin for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files ──────────────────────────────────────────────────────────────
# Serve uploaded avatars at /uploads/...
app.mount(
    "/uploads",
    StaticFiles(directory=os.path.join(os.path.dirname(__file__), "uploads")),
    name="uploads",
)

# ── API Routers ───────────────────────────────────────────────────────────────
app.include_router(models_router.router)
app.include_router(characters_router.router)
app.include_router(chats_router.router)
app.include_router(upload_router.router)


@app.get("/")
async def root():
    """Health-check / welcome endpoint."""
    return {"message": "LocalPersona AI Backend is running"}
