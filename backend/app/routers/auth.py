from fastapi import APIRouter, Depends, HTTPException, status

from app.dependencies import get_current_admin
from app.schemas import AdminOut, LoginRequest, LoginResponse
from app.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    try:
        token, admin = auth_service.login(payload.username, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    return LoginResponse(
        token=token,
        admin=AdminOut(
            username=admin["username"],
            email=admin["email"],
            created_at=admin["created_at"],
        ),
    )


@router.get("/me", response_model=AdminOut)
def me(current_admin: dict = Depends(get_current_admin)):
    return AdminOut(
        username=current_admin["username"],
        email=current_admin["email"],
        created_at=current_admin["created_at"],
    )
