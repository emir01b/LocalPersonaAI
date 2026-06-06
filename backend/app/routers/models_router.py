"""
models_router.py - API endpoints for managing LLM model configurations.

Prefix: /api/models
"""

from fastapi import APIRouter, HTTPException
from ..database import get_db
from ..schemas import ModelCreate, ModelUpdate, ModelResponse
from .. import crud

router = APIRouter(prefix="/api/models", tags=["models"])


@router.get("", response_model=list[ModelResponse])
async def list_models():
    """Return all registered LLM models."""
    async with get_db() as db:
        models = await crud.get_models(db)
        return models


@router.post("", response_model=ModelResponse, status_code=201)
async def create_model(model: ModelCreate):
    """Register a new LLM model. The GGUF file_path must exist on disk."""
    async with get_db() as db:
        created = await crud.create_model(db, model)
        return created


@router.put("/{model_id}", response_model=ModelResponse)
async def update_model(model_id: int, model: ModelUpdate):
    """Partially update an existing model's configuration."""
    async with get_db() as db:
        updated = await crud.update_model(db, model_id, model)
        return updated


@router.delete("/{model_id}", response_model=ModelResponse)
async def delete_model(model_id: int):
    """
    Delete a model by ID.
    Returns 409 if any character still references this model.
    """
    async with get_db() as db:
        deleted = await crud.delete_model(db, model_id)
        return deleted
