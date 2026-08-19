from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.ticket import TicketStatus, TicketPriority
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, CommentCreate, CommentResponse
from app.services.ticket_service import (
    create_ticket,
    get_ticket_by_id,
    list_tickets,
    update_ticket_fields,
    add_ticket_comment,
    get_ticket_comments
)
from app.security.dependencies import get_current_user_optional, get_current_user
from app.models.user import User

router = APIRouter(prefix="/tickets", tags=["Tickets"])

@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_new_ticket(
    payload: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional)
):
    """Submit a new technical incident ticket."""
    user_id = current_user.id if current_user else None
    return create_ticket(db, payload, user_id=user_id)

@router.get("", response_model=list[TicketResponse])
def get_all_tickets(
    status: TicketStatus | None = Query(None),
    priority: TicketPriority | None = Query(None),
    assigned_to: int | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Retrieve tickets list with optional filters."""
    return list_tickets(
        db,
        status_filter=status,
        priority_filter=priority,
        assigned_to=assigned_to,
        skip=skip,
        limit=limit
    )

@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket_details(ticket_id: int, db: Session = Depends(get_db)):
    """Fetch single ticket details."""
    return get_ticket_by_id(db, ticket_id)

@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    payload: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update ticket status, priority, or assignment."""
    return update_ticket_fields(db, ticket_id, payload)

@router.post("/{ticket_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def post_comment(
    ticket_id: int,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add comment to ticket."""
    return add_ticket_comment(db, ticket_id, current_user.id, payload)

@router.get("/{ticket_id}/comments", response_model=list[CommentResponse])
def get_comments(ticket_id: int, db: Session = Depends(get_db)):
    """Get comments for a ticket."""
    return get_ticket_comments(db, ticket_id)
