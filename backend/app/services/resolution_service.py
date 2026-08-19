from sqlalchemy.orm import Session
from app.models.ticket import Ticket, TicketStatus
from app.models.resolution import Resolution
from app.schemas.resolution import ResolutionCreate
from app.services.ticket_service import get_ticket_by_id, update_ticket_status
from app.rag.document_builder import build_ticket_document
from app.rag.vector_store import get_ticket_vector_store
from app.utils.logger import get_logger

logger = get_logger("services.resolution")

def record_ticket_resolution(
    db: Session,
    ticket_id: int,
    payload: ResolutionCreate,
    resolved_by_id: int
) -> Resolution:
    """Record final resolution and vectorize approved resolution back into FAISS RAG index."""
    ticket = get_ticket_by_id(db, ticket_id)

    resolution = Resolution(
        ticket_id=ticket.id,
        resolution_text=payload.resolution_text,
        resolution_type=payload.resolution_type,
        resolved_by=resolved_by_id
    )
    db.add(resolution)
    
    # Transition ticket to RESOLVED
    update_ticket_status(db, ticket_id, TicketStatus.RESOLVED)
    db.commit()
    db.refresh(resolution)

    # LOOPBACK FAISS VECTORIZATION: Add resolved ticket to future RAG evidence!
    try:
        ticket_store = get_ticket_vector_store()
        doc_str = build_ticket_document(
            ticket_id=ticket.id,
            title=ticket.title,
            description=ticket.description,
            category=ticket.category or "General",
            service=ticket.service or "General",
            resolution=payload.resolution_text
        )
        metadata = {
            "type": "HISTORICAL_TICKET",
            "ticket_id": str(ticket.id),
            "title": ticket.title,
            "category": ticket.category or "General",
            "service": ticket.service or "General",
            "description": ticket.description[:200],
            "resolution": payload.resolution_text
        }
        ticket_store.add_single(doc_str, metadata)
        logger.info(f"Loopback FAISS Vectorization: Added resolved Ticket #{ticket.ticket_number} to future RAG evidence.")
    except Exception as e:
        logger.error(f"Failed to add resolved ticket to FAISS loopback index: {e}")

    return resolution
