from app.ai.groq_client import generate_chat_completion, get_groq_client
from app.ai.prompts import SYSTEM_RAG_ANALYSIS_PROMPT, USER_RAG_ANALYSIS_PROMPT
from app.ai.guardrails import validate_input_prompt, sanitize_and_validate_output
from app.ai.output_parser import parse_ai_json_response
from app.schemas.agent import TicketAnalysisResult
from app.rag.retriever import search_all
from app.utils.logger import get_logger

logger = get_logger("ai.agent")

def analyze_ticket_with_ai(
    title: str,
    description: str,
    category: str = "General",
    priority: str = "P3"
) -> TicketAnalysisResult:
    """Orchestrate full RAG + AI Agent reasoning workflow for a technical incident."""
    logger.info(f"Initiating AI Agent analysis for ticket: '{title}'")
    
    # Step 1: Input Guardrail Check
    is_valid, msg = validate_input_prompt(description)
    if not is_valid:
        logger.warning(f"Input validation warning: {msg}")

    # Step 2: Query Controlled RAG Tool
    query_text = f"{title} {description}"
    rag_evidence = search_all(query_text, top_k=3)
    
    ticket_hits = rag_evidence.get("tickets", [])
    kb_hits = rag_evidence.get("knowledge_articles", [])

    # Format Evidence for LLM Prompt
    formatted_ticket_evidence = "\n".join([
        f"- [Historical Ticket #{t.get('ticket_id')}] Category: {t.get('category')} | Resolution: {t.get('resolution')} (Similarity: {round(t.get('score', 0)*100)}%)"
        for t in ticket_hits
    ]) or "No closely matching historical tickets found."

    formatted_kb_evidence = "\n".join([
        f"- [KB Article #{k.get('article_id')}] Title: {k.get('title')} | Snippet: {k.get('content_snippet')} (Relevance: {round(k.get('score', 0)*100)}%)"
        for k in kb_hits
    ]) or "No closely matching knowledge articles found."

    user_prompt = USER_RAG_ANALYSIS_PROMPT.format(
        title=title,
        description=description,
        category=category,
        priority=priority,
        ticket_evidence=formatted_ticket_evidence,
        kb_evidence=formatted_kb_evidence
    )

    # Step 3: Try Groq API Inference
    groq_client = get_groq_client()
    if groq_client:
        try:
            raw_response = generate_chat_completion(
                system_prompt=SYSTEM_RAG_ANALYSIS_PROMPT,
                user_prompt=user_prompt
            )
            analysis_result = parse_ai_json_response(raw_response)
            logger.info("AI Agent successfully generated grounded ticket recommendation via Groq.")
            return analysis_result
        except Exception as e:
            logger.warning(f"Groq API call failed or unconfigured: {e}. Falling back to Rule-based RAG Agent.")

    # Step 4: Rule-based RAG Fallback Agent (Ensures project is fully operable offline or without Groq key!)
    logger.info("Executing Rule-based RAG Fallback Agent...")
    
    top_kb = kb_hits[0] if kb_hits else None
    top_ticket = ticket_hits[0] if ticket_hits else None
    
    extracted_category = top_kb.get("category") if top_kb else (top_ticket.get("category") if top_ticket else category or "General Support")
    extracted_service = top_kb.get("service") if top_kb else (top_ticket.get("service") if top_ticket else "IT Desk")
    
    evidence_list = []
    recommended_steps = []
    
    if top_kb:
        evidence_list.append(f"Knowledge Base Article: '{top_kb.get('title')}'")
        recommended_steps.append(f"Follow KB article instructions: {top_kb.get('title')}")
    if top_ticket:
        evidence_list.append(f"Historical Ticket #{top_ticket.get('ticket_id')}: {top_ticket.get('title')}")
        if top_ticket.get("resolution"):
            recommended_steps.append(f"Apply proven resolution: {top_ticket.get('resolution')}")
            
    if not recommended_steps:
        recommended_steps = [
            "Verify user credentials and account active status in Active Directory.",
            "Test basic network connectivity and IP configuration.",
            "Restart client software or endpoint device.",
            "Escalate ticket to Tier 2 support if issue persists."
        ]

    confidence_score = 0.88 if (top_kb and top_kb.get("score", 0) > 0.7) else (0.75 if top_ticket else 0.65)
    
    fallback_data = {
        "summary": f"Technical issue regarding {title}. {description[:100]}...",
        "category": extracted_category,
        "service": extracted_service,
        "priority": priority or "P3",
        "symptoms": [f"User reported: {title}"],
        "entities": [extracted_service],
        "attempted_actions": ["User submitted issue ticket"],
        "likely_cause": f"Potential configuration or connectivity issue related to {extracted_service}.",
        "recommended_steps": recommended_steps,
        "evidence": evidence_list,
        "confidence": confidence_score,
        "escalation_required": confidence_score < 0.60 or priority == "P1"
    }

    sanitized = sanitize_and_validate_output(fallback_data)
    return TicketAnalysisResult(**sanitized)
