from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from app.database.database import Base

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    analysis_id = Column(Integer, ForeignKey("ai_analyses.id"), nullable=True)
    solution = Column(Text, nullable=False)   # JSON or Text step-by-step
    evidence = Column(Text, nullable=True)   # JSON array of retrieved ticket/KB sources
    confidence = Column(Float, nullable=False)
    status = Column(String(50), default="PENDING", nullable=False) # PENDING, APPROVED, MODIFIED, REJECTED
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
