from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_ai_analysis_and_approval_flow():
    # 1. Create a fresh ticket
    t_resp = client.post("/tickets", json={
        "title": "VPN login issue post password reset",
        "description": "AnyConnect VPN client fails to authenticate following password reset.",
        "category": "Network & VPN",
        "priority": "P2"
    })
    ticket_id = t_resp.json()["id"]

    # 2. Trigger AI Analysis
    a_resp = client.post(f"/tickets/{ticket_id}/analyze")
    assert a_resp.status_code == 200
    res_data = a_resp.json()
    assert "analysis" in res_data
    assert "recommendation" in res_data
    assert res_data["analysis"]["confidence"] > 0

    # 3. Verify Ticket status updated to WAITING_FOR_ENGINEER
    detail_resp = client.get(f"/tickets/{ticket_id}")
    assert detail_resp.json()["status"] == "WAITING_FOR_ENGINEER"
