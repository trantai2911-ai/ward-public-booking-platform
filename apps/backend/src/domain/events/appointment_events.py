import uuid
from datetime import datetime, timezone
from dataclasses import dataclass, field

@dataclass(frozen=True)
class AppointmentConfirmedEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.appointment.confirmed"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    citizen_cccd: str = ""
    citizen_name: str = ""
    procedure_code: str = ""
    slot_start: str = ""
    qr_signed_jws: str = ""

@dataclass(frozen=True)
class AppointmentCheckedInEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.appointment.checked_in"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    ticket_code: str = ""
    queue_number: str = ""
    checked_in_at: str = ""

@dataclass(frozen=True)
class CitizenCalledEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.queue.citizen_called"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    queue_number: str = ""
    counter_id: str = ""

@dataclass(frozen=True)
class ServingStartedEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.queue.serving_started"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    queue_number: str = ""

@dataclass(frozen=True)
class ServingCompletedEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.queue.serving_completed"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    queue_number: str = ""

@dataclass(frozen=True)
class CitizenNoShowEvent:
    event_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str = "gov.vn.hanhchinhcong.queue.citizen_no_show"
    event_timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    tenant_id: str = ""
    appointment_id: str = ""
    queue_number: str = ""
