from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.agent import AIAnalysisResponse, AIRecommendationResponse
from app.services.agent_service import (
    run_ai_ticket_analysis,
    get_latest_analysis_for_ticket,
    get_latest_recommendation_for_ticket
)
from app.services.ticket_service import get_ticket_by_id
from app.services.retrieval_service import search_combined_evidence
import json

router = APIRouter(prefix="/tickets", tags=["AI Agent"])

@router.post("/{ticket_id}/analyze")
def trigger_ticket_ai_analysis(ticket_id: int, db: Session = Depends(get_db)):
    """Trigger full AI RAG reasoning pipeline for a ticket."""
    ai_analysis, recommendation = run_ai_ticket_analysis(db, ticket_id)
    
    # Format lists from JSON strings for response
    symptoms = json.loads(ai_analysis.symptoms) if ai_analysis.symptoms else []
    entities = json.loads(ai_analysis.entities) if ai_analysis.entities else []
    attempted_actions = json.loads(ai_analysis.attempted_actions) if ai_analysis.attempted_actions else []
    solution = json.loads(recommendation.solution) if recommendation.solution else []
    evidence = json.loads(recommendation.evidence) if recommendation.evidence else []

    return {
        "status": "success",
        "analysis": {
            "id": ai_analysis.id,
            "ticket_id": ai_analysis.ticket_id,
            "summary": ai_analysis.summary,
            "category": ai_analysis.category,
            "service": ai_analysis.service,
            "priority": ai_analysis.priority,
            "symptoms": symptoms,
            "entities": entities,
            "attempted_actions": attempted_actions,
            "likely_cause": ai_analysis.likely_cause,
            "confidence": ai_analysis.confidence,
            "escalation_required": ai_analysis.escalation_required,
            "created_at": ai_analysis.created_at
        },
        "recommendation": {
            "id": recommendation.id,
            "ticket_id": recommendation.ticket_id,
            "solution": solution,
            "evidence": evidence,
            "confidence": recommendation.confidence,
            "status": recommendation.status,
            "created_at": recommendation.created_at
        }
    }

@router.get("/{ticket_id}/analysis")
def get_ticket_ai_analysis(ticket_id: int, db: Session = Depends(get_db)):
    """Retrieve saved AI analysis & recommendation for a ticket."""
    ai_analysis = get_latest_analysis_for_ticket(db, ticket_id)
    recommendation = get_latest_recommendation_for_ticket(db, ticket_id)
    
    if not ai_analysis or not recommendation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No AI analysis found for ticket ID '{ticket_id}'."
        )

    symptoms = json.loads(ai_analysis.symptoms) if ai_analysis.symptoms else []
    entities = json.loads(ai_analysis.entities) if ai_analysis.entities else []
    attempted_actions = json.loads(ai_analysis.attempted_actions) if ai_analysis.attempted_actions else []
    solution = json.loads(recommendation.solution) if recommendation.solution else []
    evidence = json.loads(recommendation.evidence) if recommendation.evidence else []

    return {
        "analysis": {
            "id": ai_analysis.id,
            "ticket_id": ai_analysis.ticket_id,
            "summary": ai_analysis.summary,
            "category": ai_analysis.category,
            "service": ai_analysis.service,
            "priority": ai_analysis.priority,
            "symptoms": symptoms,
            "entities": entities,
            "attempted_actions": attempted_actions,
            "likely_cause": ai_analysis.likely_cause,
            "confidence": ai_analysis.confidence,
            "escalation_required": ai_analysis.escalation_required,
            "created_at": ai_analysis.created_at
        },
        "recommendation": {
            "id": recommendation.id,
            "ticket_id": recommendation.ticket_id,
            "solution": solution,
            "evidence": evidence,
            "confidence": recommendation.confidence,
            "status": recommendation.status,
            "created_at": recommendation.created_at
        }
    }

@router.get("/{ticket_id}/similar")
def get_similar_evidence(ticket_id: int, top_k: int = 5, db: Session = Depends(get_db)):
    """Retrieve RAG evidence (historical tickets + KB articles) for ticket query."""
    ticket = get_ticket_by_id(db, ticket_id)
    query = f"{ticket.title} {ticket.description}"
    return search_combined_evidence(query, top_k=top_k)
