import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_full_queue_management_lifecycle():
    # 1. Create Appointment & Check-in
    booking_payload = {
        "citizen_cccd": "001098111222",
        "citizen_name": "PHAM VAN C",
        "procedure_id": "proc-01",
        "procedure_name": "Đăng ký kết hôn lần đầu",
        "procedure_code": "TP-01",
        "slot_id": "slot-queue-01",
        "booking_date": "2026-07-29",
        "start_time": "10:00",
        "end_time": "10:30"
    }
    resp_create = client.post("/api/v1/appointments", json=booking_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_create.status_code == 201
    ticket_code = resp_create.json()["data"]["ticket_code"]

    resp_checkin = client.post("/api/v1/checkin/qr", json={"ticket_code_or_qr": ticket_code}, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_checkin.status_code == 200
    appointment_id = resp_checkin.json()["data"]["appointment_id"]
    queue_num = resp_checkin.json()["data"]["queue_number"]

    # 2. Call Citizen to Counter (CHECKED_IN ➔ CALLING)
    resp_call = client.post("/api/v1/queue/call", json={"counter_id": "COUNTER-01", "appointment_id": appointment_id}, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_call.status_code == 200
    assert resp_call.json()["data"]["status"] == "CALLING"

    # 3. Start Service (CALLING ➔ IN_SERVICE)
    resp_start = client.post("/api/v1/queue/start-service", json={"appointment_id": appointment_id}, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_start.status_code == 200
    assert resp_start.json()["data"]["status"] == "IN_SERVICE"

    # 4. Complete Service (IN_SERVICE ➔ COMPLETED)
    resp_complete = client.post("/api/v1/queue/complete", json={"appointment_id": appointment_id}, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_complete.status_code == 200
    assert resp_complete.json()["data"]["status"] == "COMPLETED"
