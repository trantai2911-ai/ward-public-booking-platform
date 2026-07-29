import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_admin_procedure_and_capacity_management_flow():
    # 1. List Admin Procedures
    resp_list = client.get("/api/v1/admin/procedures", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_list.status_code == 200
    procs = resp_list.json()["data"]
    assert len(procs) >= 1

    # 2. Create New Procedure
    new_proc_payload = {
        "code": "TP-09",
        "name": "Đăng ký nhận cha mẹ con",
        "category": "Tư pháp - Hộ tịch",
        "description": "Giải quyết thủ tục nhận cha mẹ con",
        "processing_days": 1,
        "fee": 0.0,
        "required_docs": ["Tờ khai nhận cha mẹ con", "Giấy chứng sinh / Tờ khai"]
    }
    resp_create = client.post("/api/v1/admin/procedures", json=new_proc_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_create.status_code == 201
    created = resp_create.json()["data"]
    assert created["code"] == "TP-09"

    # 3. Configure Capacity Policy
    cap_payload = {
        "max_slots_per_window": 8,
        "slot_duration_minutes": 30,
        "booking_advance_days": 14,
        "max_active_bookings_per_citizen": 2
    }
    resp_cap = client.put("/api/v1/admin/capacity", json=cap_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_cap.status_code == 200
    cap_data = resp_cap.json()["data"]
    assert cap_data["max_slots_per_window"] == 8

    # 4. Add Holiday
    holiday_payload = {
        "holiday_date": "2026-09-02",
        "description": "Quốc khánh nước CHXHCN Việt Nam"
    }
    resp_holiday = client.post("/api/v1/admin/holidays", json=holiday_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_holiday.status_code == 201
