import json
import re
from app.schemas.agent import TicketAnalysisResult
from app.ai.guardrails import sanitize_and_validate_output
from app.utils.logger import get_logger

logger = get_logger("ai.output_parser")

def parse_ai_json_response(raw_text: str) -> TicketAnalysisResult:
    """Parse raw LLM string into validated Pydantic TicketAnalysisResult."""
    cleaned_text = raw_text.strip()
    
    # Strip markdown code fencing if present
    if cleaned_text.startswith("```"):
        cleaned_text = re.sub(r"^```(?:json)?\n?", "", cleaned_text)
        cleaned_text = re.sub(r"\n?```$", "", cleaned_text)

    try:
        data = json.loads(cleaned_text)
    except json.JSONDecodeError as e:
        logger.warning(f"Failed to parse LLM raw response as JSON directly: {e}. Attempting regex extraction...")
        json_match = re.search(r"\{.*\}", cleaned_text, re.DOTALL)
        if json_match:
            data = json.loads(json_match.group(0))
        else:
            raise ValueError(f"Could not extract valid JSON from LLM output: {raw_text[:200]}")

    sanitized_data = sanitize_and_validate_output(data)
    return TicketAnalysisResult(**sanitized_data)
