from datetime import datetime
from pydantic import BaseModel, ConfigDict

class ResolutionCreate(BaseModel):
    resolution_text: str
    resolution_type: str = "AI_APPROVED" # AI_APPROVED, ENGINEER_MODIFIED, MANUAL, ESCALATED

class ResolutionResponse(BaseModel):
    id: int
    ticket_id: int
    resolution_text: str
    resolution_type: str
    resolved_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
