from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.dependencies import get_current_admin
from app.schemas import UserCreateRequest, UserListResponse, UserOut, UserRole, UserUpdateRequest
from app.services import user_service

router = APIRouter(prefix="/api/users", tags=["users"], dependencies=[Depends(get_current_admin)])


@router.get("", response_model=UserListResponse)
def list_users(search: Optional[str] = None, last_key: Optional[str] = None, limit: int = 20):
    items, next_key = user_service.list_users(search, last_key, limit)
    return UserListResponse(items=items, last_key=next_key, count=len(items))


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: str):
    try:
        return user_service.get_user(user_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def create_user(
    username: str = Form(...),
    email: str = Form(...),
    full_name: str = Form(...),
    phone: Optional[str] = Form(None),
    role: UserRole = Form(UserRole.USER),
    is_active: bool = Form(True),
    image: Optional[UploadFile] = File(None),
):
    data = UserCreateRequest(
        username=username, email=email, full_name=full_name, phone=phone, role=role, is_active=is_active
    )
    try:
        return await user_service.create_user(data, image)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.put("/{user_id}", response_model=UserOut)
async def update_user(
    user_id: str,
    username: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    full_name: Optional[str] = Form(None),
    phone: Optional[str] = Form(None),
    role: Optional[UserRole] = Form(None),
    is_active: Optional[bool] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    data = UserUpdateRequest(
        username=username, email=email, full_name=full_name, phone=phone, role=role, is_active=is_active
    )
    try:
        return await user_service.update_user(user_id, data, image)
    except ValueError as exc:
        status_code = status.HTTP_404_NOT_FOUND if "no encontrado" in str(exc) else status.HTTP_400_BAD_REQUEST
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: str):
    try:
        user_service.delete_user(user_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
