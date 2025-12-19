"""
Configuration Management
File: backend/app/config.py
"""

from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    """Application Settings"""
    
    # Database
    DB_HOST: str = "localhost"
    DB_PORT: int = 5433
    DB_NAME: str = "faceme_db"
    DB_USER: str = "postgres"
    DB_PASSWORD: str = "123123123QwE"
    
    # FaceMe
    FACEME_BASE_URL: str = "http://localhost:8080"
    FACEME_API_KEY: str = ""
    
    # Nx Witness (Optional)
    NX_BASE_URL: str = ""
    NX_USERNAME: str = ""
    NX_PASSWORD: str = ""
    
    # API Settings
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG: bool = True
    LOG_LEVEL: str = "INFO"
    
    # CORS
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS origins from string to list"""
        if self.CORS_ORIGINS == "*":
            return ["*"]
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    @property
    def database_url(self) -> str:
        """Build database connection URL"""
        return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True

# Global settings instance
settings = Settings()

# Validate critical settings
if not settings.DB_PASSWORD:
    print("⚠️  WARNING: DB_PASSWORD not set!")

if not settings.FACEME_API_KEY:
    print("⚠️  WARNING: FACEME_API_KEY not set!")