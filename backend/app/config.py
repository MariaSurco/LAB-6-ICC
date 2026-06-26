from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    aws_region: str = "us-east-1"
    s3_bucket_name: str = "sise-lab06-users"
    dynamodb_users_table: str = "users"
    dynamodb_admin_table: str = "admin_users"
    jwt_secret: str = "cambiar-en-produccion-string-largo-aleatorio"
    jwt_algorithm: str = "HS256"
    jwt_expires_hours: int = 8
    admin_initial_username: str = "admin"
    admin_initial_password: str = "Admin2026!"
    frontend_origin: str = "http://localhost:5173"
    vite_api_url: str = "http://localhost:8000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
