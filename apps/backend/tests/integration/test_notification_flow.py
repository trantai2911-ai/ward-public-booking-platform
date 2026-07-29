import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_notification_outbox_relay_processing_flow():
    # 1. Create Appointment (Emits AppointmentConfirmedEvent to Outbox)
    booking_payload = {
        "citizen_cccd": "001098555666",
        "citizen_name": "HOANG VAN D",
        "procedure_id": "proc-01",
        "procedure_name": "Đăng ký kết hôn lần đầu",
        "procedure_code": "TP-01",
        "slot_id": "slot-notify-01",
        "booking_date": "2026-07-29",
        "start_time": "10:30",
        "end_time": "11:00"
    }
    resp_create = client.post("/api/v1/appointments", json=booking_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_create.status_code == 201

    # 2. Query Notification History (Triggers Outbox Worker Batch Processing)
    resp_history = client.get("/api/v1/notifications/history", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_history.status_code == 200
    history = resp_history.json()["data"]
    assert len(history) >= 1
    assert history[0]["status"] == "DELIVERED"
    assert history[0]["channel"] == "SMS"

    # 3. Query Worker Statistics
    resp_stats = client.get("/api/v1/notifications/statistics")
    assert resp_stats.status_code == 200
    stats = resp_stats.json()["data"]
    assert stats["total_processed"] >= 1
    assert stats["worker_status"] == "ACTIVE_POLLING"
