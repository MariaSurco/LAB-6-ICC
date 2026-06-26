from app.repositories.admin_repository import admin_repository
from app.security import create_access_token, verify_password


def login(username: str, password: str) -> tuple[str, dict]:
    admin = admin_repository.get_by_username(username)
    if not admin or not verify_password(password, admin["password_hash"]):
        raise ValueError("Usuario o contrasena incorrectos")

    token = create_access_token(admin["username"])
    return token, admin


def get_admin(username: str) -> dict:
    admin = admin_repository.get_by_username(username)
    if not admin:
        raise ValueError("Administrador no encontrado")
    return admin
