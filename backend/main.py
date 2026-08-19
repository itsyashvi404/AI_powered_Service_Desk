"""
FastAPI app. All routes live here — at 5 endpoints a routers/ split is
unnecessary. Run with:  uvicorn main:app --reload --port 8000
"""

from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import db
import ai
from schemas import IncidentCreate, VerifyRequest, ResolveRequest

app = FastAPI(title="AI Service Desk")

# Dev-friendly CORS. Tighten allow_origins to your real frontend URL for anything beyond local dev.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    db.init_db()
    ai.build_index()  # loads the HF dataset sample + fits TF-IDF once, not per-request


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/incidents")
def create_incident(payload: IncidentCreate):
    incident_id = db.create_incident(payload.model_dump())
    return db.get_incident(incident_id)


@app.get("/incidents")
def list_incidents(status: str | None = None, priority: str | None = None):
    return db.list_incidents(status=status, priority=priority)


@app.get("/incidents/{incident_id}")
def get_incident(incident_id: int):
    incident = db.get_incident(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident


@app.post("/incidents/{incident_id}/analyze")
def analyze_incident(incident_id: int):
    incident = db.get_incident(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    result = ai.analyze_incident(incident["description"])

    db.update_incident_fields(
        incident_id,
        {
            "ai_category": result.get("category"),
            "ai_priority": result.get("priority"),
            "ai_summary": result.get("summary"),
            "ai_causes": result.get("possible_causes", []),
            "ai_recommended_action": result.get("recommended_action"),
            "ai_similar_tickets": result.get("similar_tickets", []),
            "ai_available": result.get("ai_available", True),
            # a fresh analysis invalidates any prior verification
            "verified_by_engineer": False,
        },
    )
    return db.get_incident(incident_id)


@app.post("/incidents/{incident_id}/verify")
def verify_incident(incident_id: int, payload: VerifyRequest):
    incident = db.get_incident(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    if payload.accepted:
        # engineer agrees with the AI as-is
        fields = {
            "category": incident["ai_category"],
            "priority": incident["ai_priority"],
            "verified_by_engineer": True,
        }
    else:
        # engineer is overriding — category/priority in the payload win
        if not payload.category or not payload.priority:
            raise HTTPException(status_code=400, detail="category and priority are required when overriding")
        fields = {
            "category": payload.category,
            "priority": payload.priority,
            "verified_by_engineer": True,
        }

    db.update_incident_fields(incident_id, fields)
    return db.get_incident(incident_id)


@app.post("/incidents/{incident_id}/resolve")
def resolve_incident(incident_id: int, payload: ResolveRequest):
    incident = db.get_incident(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    db.update_incident_fields(
        incident_id,
        {
            "status": "resolved",
            "root_cause": payload.root_cause,
            "action_taken": payload.action_taken,
            "result": payload.result,
            "resolution_note": payload.resolution_note,
            "resolved_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return db.get_incident(incident_id)


from pydantic import BaseModel, Field

class ImportRequest(BaseModel):
    sample_size: int = Field(default=400, ge=10, le=1000)


@app.get("/stats")
def get_stats():
    try:
        stats = db.get_stats()
        stats["historical_tickets_count"] = ai.get_historical_count()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/import-huggingface")
def import_huggingface(payload: ImportRequest):
    try:
        count = ai.import_dataset(sample_size=payload.sample_size)
        return {"status": "success", "count": count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Import failed: {str(e)}")

