import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.ticket import Ticket, TicketStatus, TicketPriority
from app.models.comment import Comment
from app.models.user import User
from app.schemas.ticket import TicketCreate, TicketUpdate, CommentCreate
from app.utils.exceptions import EntityNotFoundException, InvalidLifecycleTransitionException
from app.utils.logger import get_logger

logger = get_logger("services.ticket")

# Valid state machine transitions dict
VALID_TRANSITIONS = {
    TicketStatus.NEW: [TicketStatus.AI_ANALYZING, TicketStatus.WAITING_FOR_ENGINEER, TicketStatus.CLOSED],
    TicketStatus.AI_ANALYZING: [TicketStatus.AI_RECOMMENDATION_READY, TicketStatus.WAITING_FOR_ENGINEER, TicketStatus.ESCALATED],
    TicketStatus.AI_RECOMMENDATION_READY: [TicketStatus.WAITING_FOR_ENGINEER, TicketStatus.APPROVED, TicketStatus.MODIFIED, TicketStatus.REJECTED, TicketStatus.ESCALATED],
    TicketStatus.WAITING_FOR_ENGINEER: [TicketStatus.APPROVED, TicketStatus.MODIFIED, TicketStatus.REJECTED, TicketStatus.ESCALATED, TicketStatus.IN_PROGRESS],
    TicketStatus.APPROVED: [TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED],
    TicketStatus.MODIFIED: [TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED],
    TicketStatus.REJECTED: [TicketStatus.AI_ANALYZING, TicketStatus.WAITING_FOR_ENGINEER, TicketStatus.CLOSED],
    TicketStatus.ESCALATED: [TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.CLOSED],
    TicketStatus.IN_PROGRESS: [TicketStatus.RESOLVED, TicketStatus.ESCALATED, TicketStatus.CLOSED],
    TicketStatus.RESOLVED: [TicketStatus.CLOSED, TicketStatus.IN_PROGRESS],
    TicketStatus.CLOSED: [TicketStatus.NEW] # Explicit reopen only
}

def generate_ticket_number() -> str:
    """Generate human-readable ticket number, e.g., INC-4892."""
    short_uuid = str(uuid.uuid4()).split("-")[0].upper()[:5]
    return f"INC-{short_uuid}"

def create_ticket(db: Session, payload: TicketCreate, user_id: int | None = None) -> Ticket:
    """Create a new support ticket in database."""
    ticket_num = generate_ticket_number()
    ticket = Ticket(
        ticket_number=ticket_num,
        title=payload.title,
        description=payload.description,
        status=TicketStatus.NEW,
        priority=payload.priority or TicketPriority.P3,
        category=payload.category,
        service=payload.service,
        created_by=user_id
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    logger.info(f"Created ticket #{ticket.ticket_number} (ID: {ticket.id})")
    return ticket

def get_ticket_by_id(db: Session, ticket_id: int) -> Ticket:
    """Retrieve ticket by numeric ID."""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise EntityNotFoundException("Ticket", ticket_id)
    return ticket

def list_tickets(
    db: Session,
    status_filter: TicketStatus | None = None,
    priority_filter: TicketPriority | None = None,
    assigned_to: int | None = None,
    created_by: int | None = None,
    skip: int = 0,
    limit: int = 100
) -> list[Ticket]:
    """Query tickets with optional filtering."""
    query = db.query(Ticket)
    if status_filter:
        query = query.filter(Ticket.status == status_filter)
    if priority_filter:
        query = query.filter(Ticket.priority == priority_filter)
    if assigned_to:
        query = query.filter(Ticket.assigned_to == assigned_to)
    if created_by:
        query = query.filter(Ticket.created_by == created_by)
        
    return query.order_by(Ticket.created_at.desc()).offset(skip).limit(limit).all()

def update_ticket_status(db: Session, ticket_id: int, target_status: TicketStatus) -> Ticket:
    """Update ticket status while enforcing strict state machine transitions."""
    ticket = get_ticket_by_id(db, ticket_id)
    current_status = ticket.status

    if current_status == target_status:
        return ticket

    allowed = VALID_TRANSITIONS.get(current_status, [])
    if target_status not in allowed:
        raise InvalidLifecycleTransitionException(current_status.value, target_status.value)

    ticket.status = target_status
    if target_status == TicketStatus.RESOLVED:
        ticket.resolved_at = datetime.now(timezone.utc)
        
    db.commit()
    db.refresh(ticket)
    logger.info(f"Transitioned Ticket #{ticket.ticket_number} from '{current_status.value}' to '{target_status.value}'")
    return ticket

def update_ticket_fields(db: Session, ticket_id: int, payload: TicketUpdate) -> Ticket:
    """Update ticket fields."""
    ticket = get_ticket_by_id(db, ticket_id)
    if payload.status:
        update_ticket_status(db, ticket_id, payload.status)
    if payload.priority:
        ticket.priority = payload.priority
    if payload.category:
        ticket.category = payload.category
    if payload.service:
        ticket.service = payload.service
    if payload.assigned_to:
        ticket.assigned_to = payload.assigned_to

    db.commit()
    db.refresh(ticket)
    return ticket

def add_ticket_comment(db: Session, ticket_id: int, user_id: int, payload: CommentCreate) -> Comment:
    """Add comment to ticket."""
    get_ticket_by_id(db, ticket_id) # Verification
    comment = Comment(
        ticket_id=ticket_id,
        user_id=user_id,
        comment=payload.comment
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

def get_ticket_comments(db: Session, ticket_id: int) -> list[Comment]:
    """List comments for a ticket."""
    return db.query(Comment).filter(Comment.ticket_id == ticket_id).order_by(Comment.created_at.asc()).all()
