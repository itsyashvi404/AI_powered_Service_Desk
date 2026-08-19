"""
Request/response validation. Kept intentionally small — 4 models for 5 endpoints.
Pydantic gives us the "validation and error handling" requirement almost for free:
FastAPI auto-returns a 422 with a clear message if a request doesn't match these shapes.
"""

from pydantic import BaseModel, Field
from typing import Optional


class IncidentCreate(BaseModel):
    title: str = Field(..., min_length=1, description="Short incident title")
    description: str = Field(..., min_length=1, description="Natural-language description of the issue")


class VerifyRequest(BaseModel):
    # accepted=True  -> engineer agrees with the AI's category/priority as-is
    # accepted=False -> engineer is overriding; category/priority below are the corrected values
    accepted: bool
    category: Optional[str] = None
    priority: Optional[str] = None


class ResolveRequest(BaseModel):
    root_cause: str = Field(..., min_length=1)
    action_taken: str = Field(..., min_length=1)
    result: str = Field(..., description="Resolved | Partially Resolved | Not Resolved | Needs Further Investigation")
    resolution_note: Optional[str] = None
