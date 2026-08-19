from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.ticket import TicketStatus, TicketPriority
from app.schemas.auth import UserResponse

class TicketCreate(BaseModel):
    title: str
    description: str
    category: str | None = None
    priority: TicketPriority | None = TicketPriority.P3
    service: str | None = None

class TicketUpdate(BaseModel):
    status: TicketStatus | None = None
    priority: TicketPriority | None = None
    category: str | None = None
    service: str | None = None
    assigned_to: int | None = None

class CommentCreate(BaseModel):
    comment: str

class CommentResponse(BaseModel):
    id: int
    ticket_id: int
    user_id: int
    comment: str
    created_at: datetime
    user: UserResponse | None = None

    model_config = ConfigDict(from_attributes=True)

class TicketResponse(BaseModel):
    id: int
    ticket_number: str
    title: str
    description: str
    status: TicketStatus
    priority: TicketPriority
    category: str | None = None
    service: str | None = None
    created_by: int | None = None
    assigned_to: int | None = None
    ai_summary: str | None = None
    ai_confidence: float | None = None
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
