from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey
from app.database.database import Base

class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    summary = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    service = Column(String(100), nullable=False)
    priority = Column(String(50), nullable=False)
    symptoms = Column(Text, nullable=True)          # JSON array string
    entities = Column(Text, nullable=True)          # JSON array string
    attempted_actions = Column(Text, nullable=True) # JSON array string
    likely_cause = Column(Text, nullable=True)
    confidence = Column(Float, nullable=False)
    escalation_required = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
