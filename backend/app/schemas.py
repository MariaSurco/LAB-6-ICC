from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserRole(str, Enum):
    USER = "USER"
    EDITOR = "EDITOR"
    VIEWER = "VIEWER"


class LoginRequest(BaseModel):
    username: str
    password: str


class AdminOut(BaseModel):
    username: str
    email: EmailStr
    created_at: str


class LoginResponse(BaseModel):
    token: str
    admin: AdminOut


class UserOut(BaseModel):
    id: str
    username: str
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    role: UserRole
    is_active: bool
    profile_image_url: Optional[str] = None
    profile_image_key: Optional[str] = None
    created_at: str
    updated_at: str


class UserListResponse(BaseModel):
    items: list[UserOut]
    last_key: Optional[str] = None
    count: int


class UserCreateRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=120)
    phone: Optional[str] = None
    role: UserRole = UserRole.USER
    is_active: bool = True


class UserUpdateRequest(BaseModel):
    username: Optional[str] = Field(default=None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    phone: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
