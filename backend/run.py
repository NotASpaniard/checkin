"""
Event Management System - Entry Point
File: backend/run.py

Usage:
    python run.py
"""

import uvicorn
from app.config import settings

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Starting Event Management System Backend")
    print("=" * 60)
    print(f"📍 Host: {settings.API_HOST}:{settings.API_PORT}")
    print(f"🗄️  Database: {settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}")
    print(f"📡 FaceMe: {settings.FACEME_BASE_URL}")
    print(f"🔄 Debug Mode: {settings.DEBUG}")
    print(f"📚 API Docs: http://localhost:{settings.API_PORT}/docs")
    print("=" * 60)
    
    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower()
    )