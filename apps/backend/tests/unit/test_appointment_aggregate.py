import pytest
from datetime import date, time
from src.domain.aggregates.appointment import Appointment
from src.domain.value_objects.slot_window import SlotWindow
from src.domain.exceptions.base import DomainRuleViolationException

def test_create_appointment_aggregate_success():
    slot_win = SlotWindow(slot_date=date(2026, 7, 29), start_time=time(8, 30), end_time=time(9, 0))
    app = Appointment.create(
        tenant_id="VN-HCI-P01",
        citizen_cccd="001098012345",
        citizen_name="NGUYỄN VĂN A",
        procedure_id="proc-01",
        procedure_name="Đăng ký kết hôn lần đầu",
        procedure_code="TP-01",
        slot_id="slot-01",
        slot_window=slot_win,
        ticket_code="HCP-20260729-1234",
        qr_signed_jws="eyJhbGciOiJSUzI1NiJ9.test"
    )

    assert app.citizen_cccd == "001098012345"
    assert app.status == "BOOKED"
    assert app.ticket_code == "HCP-20260729-1234"
    events = app.release_domain_events()
    assert len(events) == 1
    assert events[0].event_type == "gov.vn.hanhchinhcong.appointment.confirmed"

def test_invalid_cccd_throws_domain_exception():
    slot_win = SlotWindow(slot_date=date(2026, 7, 29), start_time=time(8, 30), end_time=time(9, 0))
    with pytest.raises(DomainRuleViolationException) as exc_info:
        Appointment.create(
            tenant_id="VN-HCI-P01",
            citizen_cccd="12345",  # Invalid CCCD length
            citizen_name="NGUYỄN VĂN A",
            procedure_id="proc-01",
            procedure_name="Đăng ký kết hôn",
            procedure_code="TP-01",
            slot_id="slot-01",
            slot_window=slot_win,
            ticket_code="HCP-1234",
            qr_signed_jws="test"
        )
    assert exc_info.value.code == "VAL_CITIZEN_01"
