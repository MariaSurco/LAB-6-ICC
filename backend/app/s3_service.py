import uuid

import boto3

from app.config import settings

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
ALLOWED_CONTENT_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

_s3_client = boto3.client("s3", region_name=settings.aws_region)


def validate_image(content_type: str, file_size: int) -> str:
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise ValueError("Formato de imagen no soportado. Use jpg, jpeg, png o webp.")
    if file_size > MAX_FILE_SIZE_BYTES:
        raise ValueError("La imagen supera el tamano maximo permitido de 5MB.")
    return ALLOWED_CONTENT_TYPES[content_type]


def upload_profile_image(file_bytes: bytes, content_type: str, user_id: str) -> tuple[str, str]:
    extension = validate_image(content_type, len(file_bytes))
    key = f"profiles/{user_id}/{uuid.uuid4()}.{extension}"

    _s3_client.put_object(
        Bucket=settings.s3_bucket_name,
        Key=key,
        Body=file_bytes,
        ContentType=content_type,
    )

    url = f"https://{settings.s3_bucket_name}.s3.{settings.aws_region}.amazonaws.com/{key}"
    return url, key


def delete_profile_image(key: str) -> None:
    if not key:
        return
    _s3_client.delete_object(Bucket=settings.s3_bucket_name, Key=key)
