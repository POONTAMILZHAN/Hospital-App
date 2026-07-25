from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "MediCare - Hospital Appointment System"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str = "sqlite:///./hospital.db"
    SECRET_KEY: str = "change-me-in-production-super-secret-key-for-jwt-signing"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"]

    class Config:
        env_file = ".env"


settings = Settings()
