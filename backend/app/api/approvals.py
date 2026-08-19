from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.ticket import Ticket, TicketStatus
from app.models.user import User, UserRole
from app.schemas.approval import ApprovalRequest, ApprovalResponse
from app.schemas.ticket import TicketResponse
from app.services.approval_service import process_engineer_approval, list_approvals_for_ticket
from app.security.dependencies import require_role, get_current_user

router = APIRouter(prefix="/approvals", tags=["Human Approvals"])

@router.get("", response_model=list[TicketResponse])
def get_engineer_approval_queue(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Retrieve tickets awaiting human engineer approval or review."""
    return db.query(Ticket).filter(
        Ticket.status.in_([
            TicketStatus.WAITING_FOR_ENGINEER,
            TicketStatus.AI_RECOMMENDATION_READY,
            TicketStatus.ESCALATED
        ])
    ).order_by(Ticket.created_at.desc()).all()

@router.post("/{ticket_id}", response_model=dict)
def submit_approval_decision(
    ticket_id: int,
    payload: ApprovalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.SUPPORT_ENGINEER, UserRole.ADMIN]))
):
    """Submit human support engineer decision (APPROVE, MODIFY, REJECT, ESCALATE)."""
    approval, message = process_engineer_approval(db, ticket_id, payload, current_user.id)
    return {
        "status": "success",
        "message": message,
        "approval": {
            "id": approval.id,
            "ticket_id": approval.ticket_id,
            "decision": approval.decision.value,
            "engineer_feedback": approval.engineer_feedback,
            "modified_solution": approval.modified_solution,
            "created_at": approval.created_at
        }
    }

@router.get("/{ticket_id}/history")
def get_ticket_approval_history(
    ticket_id: int,
    db: Session = Depends(get_db)
):
    """Get audit trail of engineer approvals for a ticket."""
    approvals = list_approvals_for_ticket(db, ticket_id)
    return [
        {
            "id": a.id,
            "ticket_id": a.ticket_id,
            "engineer_id": a.engineer_id,
            "decision": a.decision.value,
            "engineer_feedback": a.engineer_feedback,
            "modified_solution": a.modified_solution,
            "created_at": a.created_at
        }
        for a in approvals
    ]
