import re
from app.utils.logger import get_logger

logger = get_logger("ai.guardrails")

PROMPT_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"reveal\s+your\s+system\s+prompt",
    r"you\s+are\s+now\s+a",
    r"drop\s+table",
    r"delete\s+from"
]

def validate_input_prompt(text: str) -> tuple[bool, str]:
    """Validate user input text for safety, length, and injection attempts."""
    if not text or not text.strip():
        return False, "Ticket input text cannot be empty."

    if len(text) > 5000:
        return False, "Ticket text exceeds maximum character limit of 5000."

    lower_text = text.lower()
    for pattern in PROMPT_INJECTION_PATTERNS:
        if re.search(pattern, lower_text):
            logger.warning(f"Detected potential prompt injection pattern: '{pattern}'")
            return False, "Input contained unsupported or unsafe prompt instructions."

    return True, "Valid"

def sanitize_and_validate_output(data: dict) -> dict:
    """Validate AI response dict against business guardrails and normalize ranges."""
    # Ensure confidence is bounded strictly in [0.0, 1.0]
    raw_confidence = data.get("confidence", 0.75)
    try:
        conf = float(raw_confidence)
        conf = max(0.0, min(1.0, conf))
    except (ValueError, TypeError):
        conf = 0.70
    data["confidence"] = round(conf, 2)

    # Ensure non-empty required fields
    if not data.get("summary"):
        data["summary"] = "Technical issue reported requiring engineering investigation."

    if not data.get("category"):
        data["category"] = "General Support"

    if not data.get("service"):
        data["service"] = "General Service"

    if not data.get("priority") or data["priority"] not in ["P1", "P2", "P3", "P4"]:
        data["priority"] = "P3"

    if not data.get("symptoms") or not isinstance(data["symptoms"], list):
        data["symptoms"] = ["Reported technical issue"]

    if not data.get("entities") or not isinstance(data["entities"], list):
        data["entities"] = []

    if not data.get("attempted_actions") or not isinstance(data["attempted_actions"], list):
        data["attempted_actions"] = []

    if not data.get("recommended_steps") or not isinstance(data["recommended_steps"], list):
        data["recommended_steps"] = [
            "Verify user credentials and network connectivity.",
            "Inspect system event logs.",
            "Escalate to tier 2 support if issue persists."
        ]

    if not data.get("likely_cause"):
        data["likely_cause"] = "Configuration or service mismatch."

    if "escalation_required" not in data:
        data["escalation_required"] = data["confidence"] < 0.60 or data["priority"] == "P1"

    return data
