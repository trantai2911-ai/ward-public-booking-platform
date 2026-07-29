import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_reporting_and_analytics_kpi_flow():
    # 1. Executive Dashboard KPIs Query
    resp_dashboard = client.get("/api/v1/reports/dashboard", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_dashboard.status_code == 200
    kpis = resp_dashboard.json()["data"]
    assert "total_appointments_today" in kpis
    assert kpis["system_health_status"] == "OPERATIONAL"

    # 2. Queue Performance Report Query
    resp_queue = client.get("/api/v1/reports/queue", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_queue.status_code == 200
    q_data = resp_queue.json()["data"]
    assert "hourly_distribution" in q_data

    # 3. Officer Productivity Report Query
    resp_officers = client.get("/api/v1/reports/officers", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_officers.status_code == 200
    officers = resp_officers.json()["data"]
    assert len(officers) >= 2

    # 4. CSV Report Export Test
    resp_export = client.get("/api/v1/reports/export?report_type=appointments", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_export.status_code == 200
    assert "text/csv" in resp_export.headers["content-type"]
    assert "STT,Mã Tra Cứu" in resp_export.text
