from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
from app.models.ticket import TicketPriority

class TicketAnalysisResult(BaseModel):
    summary: str = Field(description="Brief 1-2 sentence summary of the issue")
    category: str = Field(description="Target category (e.g. Network & VPN, Endpoint, Identity, Email)")
    service: str = Field(description="Target service (e.g. VPN, WiFi, Outlook, Password Reset)")
    priority: TicketPriority = Field(default=TicketPriority.P3, description="Assigned priority: P1, P2, P3, P4")
    symptoms: list[str] = Field(default_factory=list, description="Extracted user symptoms")
    entities: list[str] = Field(default_factory=list, description="Extracted system/software/hardware entities")
    attempted_actions: list[str] = Field(default_factory=list, description="Actions user already attempted")
    likely_cause: str = Field(description="Diagnostic hypothesis of root cause")
    recommended_steps: list[str] = Field(default_factory=list, description="Step-by-step resolution instructions")
    evidence: list[str] = Field(default_factory=list, description="Retrieved tickets or KB articles used as evidence")
    confidence: float = Field(ge=0.0, le=1.0, description="Confidence score between 0.0 and 1.0")
    escalation_required: bool = Field(default=False, description="Whether human escalation is required")

class AIAnalysisResponse(BaseModel):
    id: int
    ticket_id: int
    summary: str
    category: str
    service: str
    priority: str
    symptoms: list[str]
    entities: list[str]
    attempted_actions: list[str]
    likely_cause: str | None = None
    confidence: float
    escalation_required: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class AIRecommendationResponse(BaseModel):
    id: int
    ticket_id: int
    analysis_id: int | None = None
    solution: list[str] | str
    evidence: list[dict] | list[str] | None = None
    confidence: float
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
