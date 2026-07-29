import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_vertical_slice_appointment_booking_flow():
    # 1. Query Procedures Catalog
    resp_proc = client.get("/api/v1/procedures", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_proc.status_code == 200
    procs = resp_proc.json()["data"]
    assert len(procs) > 0
    proc_id = procs[0]["id"]
    proc_name = procs[0]["name"]
    proc_code = procs[0]["code"]

    # 2. Query Available Slots
    resp_slots = client.get(f"/api/v1/slots/available?procedure_id={proc_id}&slot_date=2026-07-29", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_slots.status_code == 200
    slots = resp_slots.json()["data"]
    assert len(slots) > 0
    slot = slots[0]

    # 3. Create Appointment End-to-End
    booking_payload = {
        "citizen_cccd": "001098012345",
        "citizen_name": "NGUYỄN VĂN A",
        "procedure_id": proc_id,
        "procedure_name": proc_name,
        "procedure_code": proc_code,
        "slot_id": slot["slot_id"],
        "booking_date": "2026-07-29",
        "start_time": slot["start_time_str"],
        "end_time": slot["end_time_str"]
    }
    resp_create = client.post("/api/v1/appointments", json=booking_payload, headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_create.status_code == 201
    data = resp_create.json()["data"]
    assert data["ticket_code"].startswith("HCP-")
    assert data["citizen_cccd"] == "001098012345"
    assert data["qr_signed_jws"] is not None

    # 4. Lookup Confirmation Ticket
    appointment_id = data["appointment_id"]
    resp_get = client.get(f"/api/v1/appointments/{appointment_id}", headers={"X-Tenant-ID": "VN-HCI-P01"})
    assert resp_get.status_code == 200
    ticket_data = resp_get.json()["data"]
    assert ticket_data["appointment_id"] == appointment_id
    assert ticket_data["ticket_code"] == data["ticket_code"]
