import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_liveness_probe():
    response = client.get("/api/v1/health/liveness")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"
    assert "environment" in data

def test_readiness_probe():
    response = client.get("/api/v1/health/readiness")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "READY"
    assert data["database"] == "CONNECTED"
