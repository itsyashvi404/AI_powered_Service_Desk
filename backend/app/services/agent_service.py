import json
from sqlalchemy.orm import Session

from app.models.ticket import Ticket, TicketStatus, TicketPriority
from app.models.ai_analysis import AIAnalysis
from app.models.recommendation import Recommendation
from app.services.ticket_service import get_ticket_by_id, update_ticket_status
from app.ai.agent import analyze_ticket_with_ai
from app.utils.logger import get_logger

logger = get_logger("services.agent")

def run_ai_ticket_analysis(db: Session, ticket_id: int) -> tuple[AIAnalysis, Recommendation]:
    """Execute AI RAG analysis workflow for a ticket and persist results."""
    ticket = get_ticket_by_id(db, ticket_id)
    
    # 1. Update status to AI_ANALYZING
    update_ticket_status(db, ticket_id, TicketStatus.AI_ANALYZING)
    
    # 2. Invoke AI Agent
    analysis_result = analyze_ticket_with_ai(
        title=ticket.title,
        description=ticket.description,
        category=ticket.category or "General",
        priority=ticket.priority.value if ticket.priority else "P3"
    )

    # 3. Create AIAnalysis record
    ai_analysis = AIAnalysis(
        ticket_id=ticket.id,
        summary=analysis_result.summary,
        category=analysis_result.category,
        service=analysis_result.service,
        priority=analysis_result.priority.value,
        symptoms=json.dumps(analysis_result.symptoms),
        entities=json.dumps(analysis_result.entities),
        attempted_actions=json.dumps(analysis_result.attempted_actions),
        likely_cause=analysis_result.likely_cause,
        confidence=analysis_result.confidence,
        escalation_required=analysis_result.escalation_required
    )
    db.add(ai_analysis)
    db.flush()

    # 4. Create Recommendation record
    recommendation = Recommendation(
        ticket_id=ticket.id,
        analysis_id=ai_analysis.id,
        solution=json.dumps(analysis_result.recommended_steps),
        evidence=json.dumps(analysis_result.evidence),
        confidence=analysis_result.confidence,
        status="PENDING"
    )
    db.add(recommendation)

    # 5. Update Ticket cached AI fields
    ticket.category = analysis_result.category
    ticket.service = analysis_result.service
    ticket.priority = TicketPriority(analysis_result.priority.value)
    ticket.ai_summary = analysis_result.summary
    ticket.ai_confidence = analysis_result.confidence

    db.commit()
    db.refresh(ai_analysis)
    db.refresh(recommendation)
    db.refresh(ticket)

    # 6. Lifecycle transitions: AI_RECOMMENDATION_READY -> WAITING_FOR_ENGINEER
    update_ticket_status(db, ticket_id, TicketStatus.AI_RECOMMENDATION_READY)
    update_ticket_status(db, ticket_id, TicketStatus.WAITING_FOR_ENGINEER)

    logger.info(f"Completed AI analysis for Ticket #{ticket.ticket_number} (Confidence: {analysis_result.confidence})")
    return ai_analysis, recommendation

def get_latest_analysis_for_ticket(db: Session, ticket_id: int) -> AIAnalysis | None:
    """Fetch latest AI analysis for a ticket."""
    return db.query(AIAnalysis).filter(AIAnalysis.ticket_id == ticket_id).order_by(AIAnalysis.created_at.desc()).first()

def get_latest_recommendation_for_ticket(db: Session, ticket_id: int) -> Recommendation | None:
    """Fetch latest AI recommendation for a ticket."""
    return db.query(Recommendation).filter(Recommendation.ticket_id == ticket_id).order_by(Recommendation.created_at.desc()).first()
