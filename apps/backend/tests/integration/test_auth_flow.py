import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_authentication_and_rbac_flow():
    # 1. Login Authentication Test
    login_payload = {
        "username": "admin_ward1",
        "password": "admin_password_2026"
    }
    resp_login = client.post("/api/v1/auth/login", json=login_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_login.status_code == 200
    token_data = resp_login.json()["data"]
    assert token_data["access_token"].startswith("eyJhbGciOiJSUzI1NiJ9.")
    assert token_data["user"]["username"] == "admin_ward1"

    # 2. List Admin Users Test
    resp_users = client.get("/api/v1/admin/users", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_users.status_code == 200
    users = resp_users.json()["data"]
    assert len(users) >= 2

    # 3. List Admin Roles & Permissions Test
    resp_roles = client.get("/api/v1/admin/roles")
    assert resp_roles.status_code == 200
    roles = resp_roles.json()["data"]
    assert len(roles) >= 4
