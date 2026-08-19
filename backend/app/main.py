"""
DigiPlus AI-Powered Service Desk - Main FastAPI Application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database.database import init_db
from app.database.seed import seed_database
from app.api import (
    auth_router,
    tickets_router,
    agent_router,
    approvals_router,
    knowledge_router,
    analytics_router
)
from app.utils.logger import get_logger

logger = get_logger("app.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for application startup and shutdown."""
    logger.info(f"Starting {settings.APP_NAME} backend...")
    # Initialize SQLite Database Tables
    init_db()
    # Seed default baseline users & KB articles
    try:
        seed_database()
    except Exception as e:
        logger.warning(f"Database seed notice: {e}")
    yield
    logger.info("Shutting down backend...")

app = FastAPI(
    title=settings.APP_NAME,
    description="Full-stack AI-assisted Technical Service Desk with RAG and Human-in-the-Loop Approval Workflow",
    version="1.0.0",
    lifespan=lifespan
)

# Dev & Production CORS Middleware Configuration
origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth_router)
app.include_router(tickets_router)
app.include_router(agent_router)
app.include_router(approvals_router)
app.include_router(knowledge_router)
app.include_router(analytics_router)

@app.get("/", tags=["Root"])
def root():
    """Root endpoint welcoming visitors and providing documentation links."""
    return {
        "message": f"Welcome to {settings.APP_NAME} API Service!",
        "status": "online",
        "documentation": "/docs",
        "health_check": "/health",
        "version": "1.0.0"
    }

@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "groq_model": settings.GROQ_MODEL,
        "embedding_model": settings.EMBEDDING_MODEL
    }
