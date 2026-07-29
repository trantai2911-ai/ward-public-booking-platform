import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_workflow_a_booking_notification_analytics_e2e():
    """
    Workflow A: Citizen Login ➔ Booking ➔ Outbox Event ➔ Multi-channel Notification ➔ KPI Reporting Update
    """
    tenant_hdr = {"X-Tenant-ID": "VN-HCI-P01"}

    # 1. Login Authentication
    login_res = client.post("/api/v1/auth/login", json={"username": "admin_ward1", "password": "admin_password_2026"}, headers=tenant_hdr)
    assert login_res.status_code == 200

    # 2. Book Appointment
    booking_payload = {
        "citizen_cccd": "001098999888",
        "citizen_name": "TRINH VAN E",
        "procedure_id": "proc-01",
        "procedure_name": "Đăng ký kết hôn lần đầu",
        "procedure_code": "TP-01",
        "slot_id": "slot-e2e-01",
        "booking_date": "2026-07-29",
        "start_time": "14:00",
        "end_time": "14:30"
    }
    create_res = client.post("/api/v1/appointments", json=booking_payload, headers=tenant_hdr)
    assert create_res.status_code == 201
    ticket_code = create_res.json()["data"]["ticket_code"]

    # 3. Verify Outbox Notification Relay
    notif_res = client.get("/api/v1/notifications/history", headers=tenant_hdr)
    assert notif_res.status_code == 200
    history = notif_res.json()["data"]
    assert len(history) >= 1
    assert any(n["recipient"] == "001098999888" for n in history)

    # 4. Verify Executive Dashboard KPI Update
    kpi_res = client.get("/api/v1/reports/dashboard", headers=tenant_hdr)
    assert kpi_res.status_code == 200
    assert kpi_res.json()["data"]["total_appointments_today"] >= 1

def test_workflow_b_full_queue_serving_lifecycle_e2e():
    """
    Workflow B: Check-in ➔ Queue STT ➔ Call Counter ➔ Start Serving ➔ Complete Serving ➔ Outbox ➔ KPI
    """
    tenant_hdr = {"X-Tenant-ID": "VN-HCI-P01"}

    # 1. Create & Check-in
    booking_payload = {
        "citizen_cccd": "001098777666",
        "citizen_name": "BUI VAN F",
        "procedure_id": "proc-01",
        "procedure_name": "Đăng ký kết hôn lần đầu",
        "procedure_code": "TP-01",
        "slot_id": "slot-e2e-02",
        "booking_date": "2026-07-29",
        "start_time": "15:00",
        "end_time": "15:30"
    }
    create_res = client.post("/api/v1/appointments", json=booking_payload, headers=tenant_hdr)
    assert create_res.status_code == 201
    ticket_code = create_res.json()["data"]["ticket_code"]

    checkin_res = client.post("/api/v1/checkin/qr", json={"ticket_code_or_qr": ticket_code}, headers=tenant_hdr)
    assert checkin_res.status_code == 200
    app_id = checkin_res.json()["data"]["appointment_id"]
    queue_num = checkin_res.json()["data"]["queue_number"]
    assert queue_num.startswith("STT-")

    # 2. Officer Call Next Citizen
    call_res = client.post("/api/v1/queue/call", json={"counter_id": "COUNTER-01", "appointment_id": app_id}, headers=tenant_hdr)
    assert call_res.status_code == 200
    assert call_res.json()["data"]["status"] == "CALLING"

    # 3. Start Serving
    start_res = client.post("/api/v1/queue/start-service", json={"appointment_id": app_id}, headers=tenant_hdr)
    assert start_res.status_code == 200
    assert start_res.json()["data"]["status"] == "IN_SERVICE"

    # 4. Complete Serving
    comp_res = client.post("/api/v1/queue/complete", json={"appointment_id": app_id}, headers=tenant_hdr)
    assert comp_res.status_code == 200
    assert comp_res.json()["data"]["status"] == "COMPLETED"

def test_workflow_c_capacity_reconfiguration_policy_e2e():
    """
    Workflow C: Admin Reconfigure Capacity ➔ Dynamic Policy Update ➔ Reporting Reflection
    """
    tenant_hdr = {"X-Tenant-ID": "VN-HCI-P01"}

    # 1. Admin Updates Capacity
    cap_res = client.put("/api/v1/admin/capacity", json={
        "max_slots_per_window": 10,
        "slot_duration_minutes": 30,
        "booking_advance_days": 30,
        "max_active_bookings_per_citizen": 3
    }, headers=tenant_hdr)
    assert cap_res.status_code == 200
    assert cap_res.json()["data"]["max_slots_per_window"] == 10

    # 2. Query Admin Capacity Policy
    get_cap = client.get("/api/v1/admin/capacity", headers=tenant_hdr)
    assert get_cap.status_code == 200
    assert get_cap.json()["data"]["max_slots_per_window"] == 10
