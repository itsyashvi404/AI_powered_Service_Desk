from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import get_db
from app.models.ticket import Ticket, TicketStatus, TicketPriority
from app.models.knowledge_article import KnowledgeArticle
from app.rag.vector_store import get_ticket_vector_store, get_kb_vector_store

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/stats")
def get_system_stats(db: Session = Depends(get_db)):
    """Retrieve high-level incident desk stats for dashboard metric cards."""
    total_tickets = db.query(Ticket).count()
    new_tickets = db.query(Ticket).filter(Ticket.status == TicketStatus.NEW).count()
    pending_approvals = db.query(Ticket).filter(
        Ticket.status.in_([TicketStatus.WAITING_FOR_ENGINEER, TicketStatus.AI_RECOMMENDATION_READY, TicketStatus.ESCALATED])
    ).count()
    resolved_tickets = db.query(Ticket).filter(Ticket.status == TicketStatus.RESOLVED).count()
    p1_tickets = db.query(Ticket).filter(Ticket.priority == TicketPriority.P1).count()
    
    # Calculate average AI confidence
    avg_conf = db.query(func.avg(Ticket.ai_confidence)).filter(Ticket.ai_confidence.isnot(None)).scalar() or 0.85
    
    kb_count = db.query(KnowledgeArticle).filter(KnowledgeArticle.is_active == True).count()
    
    ticket_store = get_ticket_vector_store()
    kb_store = get_kb_vector_store()

    return {
        "total_tickets": total_tickets,
        "new_tickets": new_tickets,
        "pending_approvals": pending_approvals,
        "resolved_tickets": resolved_tickets,
        "p1_tickets": p1_tickets,
        "average_confidence": round(float(avg_conf), 2),
        "active_kb_articles": kb_count,
        "historical_tickets_indexed": ticket_store.count(),
        "kb_vectors_indexed": kb_store.count()
    }
