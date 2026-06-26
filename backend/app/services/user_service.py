import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import UploadFile

from app.repositories.user_repository import user_repository
from app.schemas import UserCreateRequest, UserUpdateRequest
from app.services.image_service import remove_profile_image, replace_profile_image


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def list_users(search: Optional[str], last_key: Optional[str], limit: int) -> tuple[list[dict], Optional[str]]:
    return user_repository.list_users(search, last_key, limit)


def get_user(user_id: str) -> dict:
    user = user_repository.get_by_id(user_id)
    if not user:
        raise ValueError("Usuario no encontrado")
    return user


async def create_user(data: UserCreateRequest, image: Optional[UploadFile]) -> dict:
    existing = user_repository.get_by_email(data.email)
    if existing:
        raise ValueError("Ya existe un usuario con ese correo electronico")

    user_id = str(uuid.uuid4())
    profile_image_url = None
    profile_image_key = None

    if image and image.filename:
        file_bytes = await image.read()
        profile_image_url, profile_image_key = replace_profile_image(
            file_bytes, image.content_type, user_id, None
        )

    now = _now_iso()
    user = {
        "id": user_id,
        "username": data.username,
        "email": data.email,
        "full_name": data.full_name,
        "phone": data.phone or "",
        "role": data.role.value,
        "is_active": data.is_active,
        "profile_image_url": profile_image_url or "",
        "profile_image_key": profile_image_key or "",
        "created_at": now,
        "updated_at": now,
    }
    return user_repository.create(user)


async def update_user(user_id: str, data: UserUpdateRequest, image: Optional[UploadFile]) -> dict:
    current = get_user(user_id)

    if data.email and data.email != current["email"]:
        existing = user_repository.get_by_email(data.email)
        if existing and existing["id"] != user_id:
            raise ValueError("Ya existe un usuario con ese correo electronico")

    updates: dict = {}
    for field in ("username", "email", "full_name", "phone", "is_active"):
        value = getattr(data, field)
        if value is not None:
            updates[field] = value

    if data.role is not None:
        updates["role"] = data.role.value

    if image and image.filename:
        file_bytes = await image.read()
        new_url, new_key = replace_profile_image(
            file_bytes, image.content_type, user_id, current.get("profile_image_key") or None
        )
        updates["profile_image_url"] = new_url
        updates["profile_image_key"] = new_key

    updates["updated_at"] = _now_iso()
    return user_repository.update(user_id, updates)


def delete_user(user_id: str) -> None:
    user = get_user(user_id)
    remove_profile_image(user.get("profile_image_key") or None)
    user_repository.delete(user_id)
