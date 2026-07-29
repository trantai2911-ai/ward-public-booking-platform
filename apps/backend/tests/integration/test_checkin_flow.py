import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_full_appointment_booking_and_qr_checkin_flow():
    # 1. Create Appointment
    booking_payload = {
        "citizen_cccd": "001098099999",
        "citizen_name": "TRAN VAN B",
        "procedure_id": "proc-01",
        "procedure_name": "Đăng ký kết hôn lần đầu",
        "procedure_code": "TP-01",
        "slot_id": "slot-test-01",
        "booking_date": "2026-07-29",
        "start_time": "09:00",
        "end_time": "09:30"
    }
    resp_create = client.post("/api/v1/appointments", json=booking_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_create.status_code == 201
    created_data = resp_create.json()["data"]
    ticket_code = created_data["ticket_code"]

    # 2. Check-in with QR / Ticket Code
    checkin_payload = {
        "ticket_code_or_qr": ticket_code,
        "counter_id": "COUNTER-01"
    }
    resp_checkin = client.post("/api/v1/checkin/qr", json=checkin_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_checkin.status_code == 200
    checkin_data = resp_checkin.json()["data"]
    assert checkin_data["ticket_code"] == ticket_code
    assert checkin_data["status"] == "CHECKED_IN"
    assert checkin_data["queue_number"].startswith("STT-")

    # 3. Duplicate Check-in Attempt Should Fail (Domain Invariant)
    resp_dup = client.post("/api/v1/checkin/qr", json=checkin_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_dup.status_code == 422
    err_detail = resp_dup.json()["detail"]
    assert err_detail["code"] == "CHECKIN_001"
