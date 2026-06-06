"""
chats_router.py - API endpoints for chat sessions and message exchange.

Prefix: /api
Handles chat CRUD, message retrieval, and the core send-message flow
that invokes the local LLM for AI responses.
"""

import json
import asyncio
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from ..database import get_db
from ..schemas import (
    ChatCreate,
    ChatResponse,
    MessageResponse,
    SendMessageRequest,
)
from .. import crud
from ..llm.llama_runner import generate_response, generate_stream

router = APIRouter(prefix="/api", tags=["chats"])


@router.get("/chats", response_model=list[ChatResponse])
async def list_chats(character_id: int | None = None):
    """Return all chats, optionally filtered by character_id."""
    async with get_db() as db:
        chats = await crud.get_chats(db, character_id=character_id)
        return chats


@router.post("/chats", response_model=ChatResponse, status_code=201)
async def create_chat(chat: ChatCreate):
    """Start a new chat session for a given character."""
    async with get_db() as db:
        created = await crud.create_chat(db, chat)
        return created


@router.get("/chats/{chat_id}/messages", response_model=list[MessageResponse])
async def get_chat_messages(chat_id: int):
    """Return all messages in a chat, ordered chronologically."""
    async with get_db() as db:
        messages = await crud.get_chat_messages(db, chat_id)
        return messages


@router.delete("/chats/{chat_id}", response_model=ChatResponse)
async def delete_chat(chat_id: int):
    """Delete a chat and all its messages (cascade)."""
    async with get_db() as db:
        deleted = await crud.delete_chat(db, chat_id)
        return deleted


@router.post("/chat/send", response_model=MessageResponse)
async def send_message(request: SendMessageRequest):
    """
    Send a user message and receive an AI response.

    Flow:
    1. Validate the chat, character, and model all exist.
    2. Retrieve conversation history.
    3. Persist the user message.
    4. Invoke the local LLM to generate a reply.
    5. Persist and return the assistant message.
    """
    async with get_db() as db:
        # 1. Resolve the full chain: chat → character → model
        chat = await crud.get_chat(db, request.chat_id)
        character = await crud.get_character(db, chat["character_id"])
        model_config = await crud.get_model(db, character["model_id"])

        # 2. Fetch conversation history
        previous_messages = await crud.get_chat_messages(db, request.chat_id)

        # 3. Save the user's message
        await crud.create_message(db, request.chat_id, "user", request.content)

        # 4. Generate an AI response
        try:
            # Build the history list including the new user message
            history = [{"role": m["role"], "content": m["content"]} for m in previous_messages]
            history.append({"role": "user", "content": request.content})

            ai_content = generate_response(
                model_config=model_config,
                system_prompt=character["system_prompt"],
                messages=history,
            )
        except Exception as exc:
            raise HTTPException(
                status_code=500,
                detail=f"LLM generation failed: {str(exc)}",
            )

        # 5. Save and return the assistant's reply
        assistant_message = await crud.create_message(
            db, request.chat_id, "assistant", ai_content
        )
        return assistant_message


@router.post("/chat/stream")
async def send_message_stream(request: SendMessageRequest):
    """
    Send a user message and receive an AI response via Server-Sent Events (SSE).
    """
    async with get_db() as db:
        chat = await crud.get_chat(db, request.chat_id)
        character = await crud.get_character(db, chat["character_id"])
        model_config = await crud.get_model(db, character["model_id"])

        previous_messages = await crud.get_chat_messages(db, request.chat_id)
        await crud.create_message(db, request.chat_id, "user", request.content)

        history = [{"role": m["role"], "content": m["content"]} for m in previous_messages]
        history.append({"role": "user", "content": request.content})

    async def event_generator():
        full_content = ""
        try:
            for token in generate_stream(
                model_config=model_config,
                system_prompt=character["system_prompt"],
                messages=history,
            ):
                full_content += token
                # SSE format: data: <content>\n\n
                yield f"data: {json.dumps({'token': token})}\n\n"
                await asyncio.sleep(0.01)  # Force yield to allow transmission
        except Exception as exc:
            yield f"data: {json.dumps({'error': str(exc)})}\n\n"
            return

        # After streaming is done, persist the assistant message
        async with get_db() as db:
            await crud.create_message(
                db, request.chat_id, "assistant", full_content
            )
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable buffering in Nginx/proxies
        }
    )
