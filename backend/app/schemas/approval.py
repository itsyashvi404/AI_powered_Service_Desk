from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.approval import ApprovalDecision

class ApprovalRequest(BaseModel):
    decision: ApprovalDecision
    engineer_feedback: str | None = None
    modified_solution: str | list[str] | None = None

class ApprovalResponse(BaseModel):
    id: int
    ticket_id: int
    recommendation_id: int
    engineer_id: int
    decision: ApprovalDecision
    engineer_feedback: str | None = None
    modified_solution: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
