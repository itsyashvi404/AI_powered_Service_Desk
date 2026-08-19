from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_ticket_crud_and_lifecycle():
    # 1. Create Ticket
    create_resp = client.post("/tickets", json={
        "title": "Pytest Laptop Wi-Fi Dropping Issue",
        "description": "Wi-Fi continuously disconnects on corporate laptop.",
        "category": "Network & VPN",
        "priority": "P2",
        "service": "WiFi"
    })
    assert create_resp.status_code == 201
    ticket = create_resp.json()
    ticket_id = ticket["id"]
    assert ticket["status"] == "NEW"
    assert ticket["priority"] == "P2"

    # 2. List Tickets
    list_resp = client.get("/tickets")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) >= 1

    # 3. Fetch Details
    get_resp = client.get(f"/tickets/{ticket_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["ticket_number"] == ticket["ticket_number"]
