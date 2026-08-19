"""
Plain sqlite3 — no ORM. At 1 table and 5 endpoints, SQLAlchemy/SQLModel is
overhead you don't need in a 2-hour build. Swap in SQLModel later if the
schema grows past this one table.
"""

import sqlite3
import json
import os
from datetime import datetime, timezone

DB_PATH = os.path.join(os.path.dirname(__file__), "incidents.db")


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT DEFAULT 'open',              -- open | in_progress | resolved
            category TEXT,                            -- confirmed value (set only after verification)
            priority TEXT,                             -- confirmed value (set only after verification)
            ai_category TEXT,                           -- raw AI suggestion, never shown as "truth"
            ai_priority TEXT,
            ai_summary TEXT,
            ai_causes TEXT,                              -- JSON string: [{cause, confidence}]
            ai_recommended_action TEXT,
            ai_similar_tickets TEXT,                       -- JSON string: [{id, category, similarity, snippet}]
            ai_available INTEGER DEFAULT 1,                 -- 0 if the last AI call failed
            verified_by_engineer INTEGER DEFAULT 0,
            root_cause TEXT,
            action_taken TEXT,
            result TEXT,
            resolution_note TEXT,
            created_at TEXT,
            updated_at TEXT,
            resolved_at TEXT
        )
        """
    )
    conn.commit()
    conn.close()


def _now():
    return datetime.now(timezone.utc).isoformat()


def create_incident(data: dict) -> int:
    conn = get_conn()
    now = _now()
    cur = conn.execute(
        "INSERT INTO incidents (title, description, status, created_at, updated_at) "
        "VALUES (?, ?, 'open', ?, ?)",
        (data["title"], data["description"], now, now),
    )
    conn.commit()
    incident_id = cur.lastrowid
    conn.close()
    return incident_id


def _row_to_dict(row: sqlite3.Row) -> dict:
    d = dict(row)
    for field in ("ai_causes", "ai_similar_tickets"):
        if d.get(field):
            try:
                d[field] = json.loads(d[field])
            except (TypeError, ValueError):
                d[field] = []
        else:
            d[field] = []
    d["ai_available"] = bool(d.get("ai_available"))
    d["verified_by_engineer"] = bool(d.get("verified_by_engineer"))
    return d


def get_incident(incident_id: int):
    conn = get_conn()
    row = conn.execute("SELECT * FROM incidents WHERE id = ?", (incident_id,)).fetchone()
    conn.close()
    return _row_to_dict(row) if row else None


def list_incidents(status: str | None = None, priority: str | None = None):
    conn = get_conn()
    query = "SELECT * FROM incidents WHERE 1=1"
    params: list = []
    if status:
        query += " AND status = ?"
        params.append(status)
    if priority:
        query += " AND priority = ?"
        params.append(priority)
    query += " ORDER BY created_at DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [_row_to_dict(r) for r in rows]


def update_incident_fields(incident_id: int, fields: dict):
    """Generic partial-update helper — every write path in main.py goes through this."""
    conn = get_conn()
    fields = dict(fields)
    fields["updated_at"] = _now()

    # JSON-encode any list/dict values before writing to sqlite
    for k, v in fields.items():
        if isinstance(v, (list, dict)):
            fields[k] = json.dumps(v)
        if isinstance(v, bool):
            fields[k] = int(v)

    set_clause = ", ".join(f"{k} = ?" for k in fields)
    values = list(fields.values()) + [incident_id]
    conn.execute(f"UPDATE incidents SET {set_clause} WHERE id = ?", values)
    conn.commit()
    conn.close()


def get_stats() -> dict:
    conn = get_conn()
    total = conn.execute("SELECT COUNT(*) FROM incidents").fetchone()[0]
    
    # Status counts
    status_rows = conn.execute("SELECT status, COUNT(*) as count FROM incidents GROUP BY status").fetchall()
    status_counts = {r["status"]: r["count"] for r in status_rows}
    for s in ["open", "in_progress", "resolved"]:
        status_counts.setdefault(s, 0)
            
    # Priority counts
    priority_rows = conn.execute("SELECT priority, COUNT(*) as count FROM incidents GROUP BY priority").fetchall()
    priority_counts = {r["priority"] or "Unassigned": r["count"] for r in priority_rows}
    
    # Category counts
    category_rows = conn.execute("SELECT category, COUNT(*) as count FROM incidents GROUP BY category").fetchall()
    category_counts = {r["category"] or "Unassigned": r["count"] for r in category_rows}
    
    conn.close()
    return {
        "total_incidents": total,
        "status_counts": status_counts,
        "priority_counts": priority_counts,
        "category_counts": category_counts,
    }

