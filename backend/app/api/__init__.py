from app.api.auth import router as auth_router
from app.api.tickets import router as tickets_router
from app.api.agent import router as agent_router
from app.api.approvals import router as approvals_router
from app.api.knowledge import router as knowledge_router
from app.api.analytics import router as analytics_router

__all__ = [
    "auth_router",
    "tickets_router",
    "agent_router",
    "approvals_router",
    "knowledge_router",
    "analytics_router"
]
