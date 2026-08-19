from app.services.auth_service import register_user, authenticate_user
from app.services.ticket_service import (
    create_ticket,
    get_ticket_by_id,
    list_tickets,
    update_ticket_status,
    update_ticket_fields,
    add_ticket_comment,
    get_ticket_comments
)
from app.services.agent_service import run_ai_ticket_analysis, get_latest_analysis_for_ticket, get_latest_recommendation_for_ticket
from app.services.retrieval_service import search_tickets_evidence, search_kb_evidence, search_combined_evidence
from app.services.knowledge_service import (
    create_knowledge_article,
    update_knowledge_article,
    list_knowledge_articles,
    get_knowledge_article,
    delete_knowledge_article,
    reindex_knowledge_base
)
from app.services.approval_service import process_engineer_approval, list_approvals_for_ticket
from app.services.resolution_service import record_ticket_resolution

__all__ = [
    "register_user",
    "authenticate_user",
    "create_ticket",
    "get_ticket_by_id",
    "list_tickets",
    "update_ticket_status",
    "update_ticket_fields",
    "add_ticket_comment",
    "get_ticket_comments",
    "run_ai_ticket_analysis",
    "get_latest_analysis_for_ticket",
    "get_latest_recommendation_for_ticket",
    "search_tickets_evidence",
    "search_kb_evidence",
    "search_combined_evidence",
    "create_knowledge_article",
    "update_knowledge_article",
    "list_knowledge_articles",
    "get_knowledge_article",
    "delete_knowledge_article",
    "reindex_knowledge_base",
    "process_engineer_approval",
    "list_approvals_for_ticket",
    "record_ticket_resolution"
]
