import uuid
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_user_registration_and_login():
    unique_str = str(uuid.uuid4())[:6]
    email = f"pytest_user_{unique_str}@digiplus.com"
    
    # 1. Register User
    reg_resp = client.post("/auth/register", json={
        "name": "Pytest User",
        "email": email,
        "password": "testpassword123",
        "role": "USER"
    })
    assert reg_resp.status_code == 201
    assert reg_resp.json()["email"] == email

    # 2. Login User
    login_resp = client.post("/auth/login", json={
        "email": email,
        "password": "testpassword123"
    })
    assert login_resp.status_code == 200
    token_data = login_resp.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"

    # 3. Get /auth/me with Bearer token
    token = token_data["access_token"]
    me_resp = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == email
