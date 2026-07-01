import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central app configuration, overridable via environment variables / .env file."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Job Application Tracker API"

    # Default to a local SQLite file so the project runs with zero extra setup.
    # In docker-compose / production this is overridden to a Postgres URL.
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./job_tracker.db")

    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-change-me-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

    # Comma separated list of origins allowed to call the API (the frontend dev server, etc.)
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
