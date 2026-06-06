"""
upload_router.py - File upload endpoints (avatars).

Prefix: /api/upload
"""

import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException

router = APIRouter(prefix="/api/upload", tags=["upload"])

# Absolute path to the avatars directory, relative to this file's location
AVATARS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "avatars")


@router.post("/avatar")
async def upload_avatar(file: UploadFile = File(...)):
    """
    Upload an avatar image file.

    The file is saved with a UUID-based filename to avoid collisions.
    Returns the relative path suitable for storing in the database.
    """
    # Ensure the upload directory exists
    os.makedirs(AVATARS_DIR, exist_ok=True)

    # Extract file extension from the original filename
    ext = ""
    if file.filename and "." in file.filename:
        ext = file.filename.rsplit(".", 1)[1].lower()
        ext = f".{ext}"

    # Generate a unique filename
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(AVATARS_DIR, unique_name)

    # Write the uploaded file to disk
    try:
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save avatar file: {str(exc)}",
        )

    # Return the relative path for database storage and frontend access
    relative_path = f"/uploads/avatars/{unique_name}"
    return {"path": relative_path}
