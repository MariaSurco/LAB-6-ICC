import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.config import settings
from app.repositories.admin_repository import admin_repository
from app.repositories.user_repository import user_repository
from app.security import hash_password


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def seed_admin():
    existing = admin_repository.get_by_username(settings.admin_initial_username)
    if existing:
        print(f"Admin '{settings.admin_initial_username}' ya existe, se omite.")
        return

    admin_repository.create(
        {
            "username": settings.admin_initial_username,
            "email": f"{settings.admin_initial_username}@admin-app.com",
            "password_hash": hash_password(settings.admin_initial_password),
            "created_at": now_iso(),
        }
    )
    print(f"Admin '{settings.admin_initial_username}' creado.")


def seed_users():
    existing_user = user_repository.get_by_email("sofia.ramirez@example.com")
    if existing_user:
        print("Usuarios de ejemplo ya existen, se omite seed de usuarios.")
        return

    sample_users = [
        {"username": "sofia.ramirez", "email": "sofia.ramirez@example.com", "full_name": "Sofia Ramirez", "phone": "+51987654321", "role": "EDITOR"},
        {"username": "carlos.mendoza", "email": "carlos.mendoza@example.com", "full_name": "Carlos Mendoza", "phone": "+51987654322", "role": "USER"},
        {"username": "lucia.torres", "email": "lucia.torres@example.com", "full_name": "Lucia Torres", "phone": "+51987654323", "role": "VIEWER"},
        {"username": "mateo.flores", "email": "mateo.flores@example.com", "full_name": "Mateo Flores", "phone": "+51987654324", "role": "USER"},
        {"username": "valentina.rojas", "email": "valentina.rojas@example.com", "full_name": "Valentina Rojas", "phone": "+51987654325", "role": "EDITOR"},
    ]

    now = now_iso()
    for data in sample_users:
        user_repository.create(
            {
                "id": str(uuid.uuid4()),
                "username": data["username"],
                "email": data["email"],
                "full_name": data["full_name"],
                "phone": data["phone"],
                "role": data["role"],
                "is_active": True,
                "profile_image_url": "",
                "profile_image_key": "",
                "created_at": now,
                "updated_at": now,
            }
        )
    print(f"{len(sample_users)} usuarios de ejemplo creados.")


if __name__ == "__main__":
    seed_admin()
    seed_users()
    print("Listo: seed completado.")
