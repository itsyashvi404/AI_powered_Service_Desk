import json
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.approval import Approval, ApprovalDecision
from app.models.recommendation import Recommendation
from app.models.ticket import TicketStatus
from app.schemas.approval import ApprovalRequest
from app.schemas.resolution import ResolutionCreate
from app.services.ticket_service import get_ticket_by_id, update_ticket_status
from app.services.agent_service import get_latest_recommendation_for_ticket
from app.services.resolution_service import record_ticket_resolution
from app.utils.exceptions import EntityNotFoundException
from app.utils.logger import get_logger

logger = get_logger("services.approval")

def process_engineer_approval(
    db: Session,
    ticket_id: int,
    payload: ApprovalRequest,
    engineer_id: int
) -> tuple[Approval, str]:
    """Process Support Engineer human approval decision on AI recommendation."""
    ticket = get_ticket_by_id(db, ticket_id)
    rec = get_latest_recommendation_for_ticket(db, ticket_id)
    if not rec:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"No AI recommendation found for ticket ID '{ticket_id}'."
        )

    modified_solution_text = None
    if isinstance(payload.modified_solution, list):
        modified_solution_text = json.dumps(payload.modified_solution)
    elif isinstance(payload.modified_solution, str):
        modified_solution_text = payload.modified_solution

    approval = Approval(
        ticket_id=ticket.id,
        recommendation_id=rec.id,
        engineer_id=engineer_id,
        decision=payload.decision,
        engineer_feedback=payload.engineer_feedback,
        modified_solution=modified_solution_text
    )
    db.add(approval)

    # Action routing based on decision
    if payload.decision == ApprovalDecision.APPROVED:
        rec.status = "APPROVED"
        update_ticket_status(db, ticket_id, TicketStatus.APPROVED)
        update_ticket_status(db, ticket_id, TicketStatus.IN_PROGRESS)
        
        # Parse solution text for resolution
        try:
            steps = json.loads(rec.solution)
            resolution_text = "\n".join(steps) if isinstance(steps, list) else str(steps)
        except Exception:
            resolution_text = rec.solution

        record_ticket_resolution(
            db=db,
            ticket_id=ticket_id,
            payload=ResolutionCreate(
                resolution_text=f"AI Recommendation Approved by Engineer:\n{resolution_text}",
                resolution_type="AI_APPROVED"
            ),
            resolved_by_id=engineer_id
        )
        message = "AI Recommendation approved and ticket resolved."

    elif payload.decision == ApprovalDecision.MODIFIED:
        rec.status = "MODIFIED"
        update_ticket_status(db, ticket_id, TicketStatus.MODIFIED)
        update_ticket_status(db, ticket_id, TicketStatus.IN_PROGRESS)

        final_text = modified_solution_text or payload.engineer_feedback or "Engineer modified resolution."
        record_ticket_resolution(
            db=db,
            ticket_id=ticket_id,
            payload=ResolutionCreate(
                resolution_text=f"Engineer Modified Resolution:\n{final_text}",
                resolution_type="ENGINEER_MODIFIED"
            ),
            resolved_by_id=engineer_id
        )
        message = "AI Recommendation modified and ticket resolved."

    elif payload.decision == ApprovalDecision.REJECTED:
        rec.status = "REJECTED"
        update_ticket_status(db, ticket_id, TicketStatus.REJECTED)
        message = "AI Recommendation rejected by engineer."

    elif payload.decision == ApprovalDecision.ESCALATED:
        rec.status = "ESCALATED"
        update_ticket_status(db, ticket_id, TicketStatus.ESCALATED)
        message = "Ticket escalated for Tier 2 Senior Support."

    db.commit()
    db.refresh(approval)
    logger.info(f"Processed decision '{payload.decision.value}' for Ticket #{ticket.ticket_number} by Engineer ID {engineer_id}")
    return approval, message

def list_approvals_for_ticket(db: Session, ticket_id: int) -> list[Approval]:
    return db.query(Approval).filter(Approval.ticket_id == ticket_id).order_by(Approval.created_at.desc()).all()
