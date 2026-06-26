from app.s3_service import delete_profile_image, upload_profile_image


def replace_profile_image(file_bytes: bytes, content_type: str, user_id: str, old_key: str | None) -> tuple[str, str]:
    new_url, new_key = upload_profile_image(file_bytes, content_type, user_id)
    if old_key:
        delete_profile_image(old_key)
    return new_url, new_key


def remove_profile_image(key: str | None) -> None:
    if key:
        delete_profile_image(key)
