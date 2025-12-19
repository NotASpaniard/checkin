"""
Event Management System - Main FastAPI Application
File: backend/app/main.py
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.config import settings
from app.database import db
from app.utils.websocket import manager

# Import API routers
from app.api import events, registrations, checkins, analytics, utilities

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("🚀 Starting Event Management System...")
    await db.connect()
    logger.info("✅ Database connected")
    
    yield
    
    # Shutdown
    logger.info("🛑 Shutting down...")
    await db.disconnect()
    logger.info("✅ Database disconnected")

# Create FastAPI app
app = FastAPI(
    title="Event Management System API",
    description="Backend API cho hệ thống quản lý sự kiện với FaceMe + Nx Witness",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(events.router, prefix="/api/events", tags=["Events"])
app.include_router(registrations.router, prefix="/api/registrations", tags=["Registrations"])
app.include_router(checkins.router, prefix="/api/checkins", tags=["Check-ins"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(utilities.router, prefix="/api", tags=["Utilities"])

# Root endpoints
@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "Event Management System",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check"""
    try:
        await db.fetch_one("SELECT 1")
        db_status = "healthy"
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        db_status = "unhealthy"
    
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "components": {
            "database": db_status,
            "api": "healthy"
        }
    }

# WebSocket endpoint for real-time updates
@app.websocket("/ws/events/{event_id}")
async def websocket_endpoint(websocket: WebSocket, event_id: int):
    """WebSocket cho real-time check-in updates"""
    await manager.connect(websocket, event_id)
    try:
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
            # Echo back for testing
            await websocket.send_json({
                "type": "ping",
                "message": f"Connected to event {event_id}"
            })
    except WebSocketDisconnect:
        manager.disconnect(websocket, event_id)
        logger.info(f"WebSocket disconnected from event {event_id}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG
    )