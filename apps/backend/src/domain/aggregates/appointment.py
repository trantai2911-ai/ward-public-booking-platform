from datetime import datetime, timezone
from typing import List, Any
from src.domain.value_objects.appointment_id import AppointmentId
from src.domain.value_objects.citizen_cccd import CitizenCCCD
from src.domain.value_objects.slot_window import SlotWindow
from src.domain.events.appointment_events import AppointmentConfirmedEvent
from src.domain.exceptions.base import DomainRuleViolationException

class Appointment:
    """
    Appointment Aggregate Root.
    Encapsulated state, zero public setters, immutable invariant enforcement.
    """
    def __init__(
        self,
        appointment_id: AppointmentId,
        tenant_id: str,
        citizen_cccd: CitizenCCCD,
        citizen_name: str,
        procedure_id: str,
        procedure_name: str,
        procedure_code: str,
        slot_id: str,
        slot_window: SlotWindow,
        ticket_code: str,
        qr_signed_jws: str,
        status: str = "BOOKED",
        version: int = 1,
        created_at: datetime | None = None
    ):
        self._appointment_id = appointment_id
        self._tenant_id = tenant_id
        self._citizen_cccd = citizen_cccd
        self._citizen_name = citizen_name
        self._procedure_id = procedure_id
        self._procedure_name = procedure_name
        self._procedure_code = procedure_code
        self._slot_id = slot_id
        self._slot_window = slot_window
        self._ticket_code = ticket_code
        self._qr_signed_jws = qr_signed_jws
        self._status = status
        self._version = version
        self._created_at = created_at or datetime.now(timezone.utc)

        self._domain_events: List[Any] = []
        self._validate_invariants()

    def _validate_invariants(self) -> None:
        if not self._tenant_id:
            raise DomainRuleViolationException("Tenant ID không được để trống", "VAL_TENANT_01")
        if not self._ticket_code:
            raise DomainRuleViolationException("Mã tra cứu không được để trống", "VAL_TICKET_01")
        if self._status not in ["BOOKED", "CHECKED_IN", "IN_SERVICE", "COMPLETED", "EXPIRED_LATE", "CANCELLED"]:
            raise DomainRuleViolationException(f"Trạng thái lịch hẹn không hợp lệ: {self._status}", "VAL_STATUS_01")

    @classmethod
    def create(
        cls,
        tenant_id: str,
        citizen_cccd: str,
        citizen_name: str,
        procedure_id: str,
        procedure_name: str,
        procedure_code: str,
        slot_id: str,
        slot_window: SlotWindow,
        ticket_code: str,
        qr_signed_jws: str
    ) -> "Appointment":
        cccd_vo = CitizenCCCD(citizen_cccd)
        appointment_id = AppointmentId.generate()

        instance = cls(
            appointment_id=appointment_id,
            tenant_id=tenant_id,
            citizen_cccd=cccd_vo,
            citizen_name=citizen_name,
            procedure_id=procedure_id,
            procedure_name=procedure_name,
            procedure_code=procedure_code,
            slot_id=slot_id,
            slot_window=slot_window,
            ticket_code=ticket_code,
            qr_signed_jws=qr_signed_jws,
            status="BOOKED",
            version=1
        )

        # Record Domain Event
        event = AppointmentConfirmedEvent(
            tenant_id=tenant_id,
            appointment_id=str(appointment_id),
            citizen_cccd=str(cccd_vo),
            citizen_name=citizen_name,
            procedure_code=procedure_code,
            slot_start=slot_window.slot_date.isoformat(),
            qr_signed_jws=qr_signed_jws
        )
        instance._domain_events.append(event)
        return instance

    @property
    def id(self) -> str:
        return str(self._appointment_id)

    @property
    def tenant_id(self) -> str:
        return self._tenant_id

    @property
    def citizen_cccd(self) -> str:
        return str(self._citizen_cccd)

    @property
    def citizen_name(self) -> str:
        return self._citizen_name

    @property
    def procedure_id(self) -> str:
        return self._procedure_id

    @property
    def procedure_name(self) -> str:
        return self._procedure_name

    @property
    def procedure_code(self) -> str:
        return self._procedure_code

    @property
    def slot_id(self) -> str:
        return self._slot_id

    @property
    def slot_window(self) -> SlotWindow:
        return self._slot_window

    @property
    def ticket_code(self) -> str:
        return self._ticket_code

    @property
    def qr_signed_jws(self) -> str:
        return self._qr_signed_jws

    @property
    def status(self) -> str:
        return self._status

    @property
    def version(self) -> int:
        return self._version

    @property
    def created_at(self) -> datetime:
        return self._created_at

    @property
    def queue_number(self) -> str | None:
        return getattr(self, "_queue_number", None)

    def check_in(self, queue_number: str) -> None:
        """
        Transition Appointment state from BOOKED to CHECKED_IN.
        Enforces domain invariant: Only BOOKED appointments can be checked in once.
        """
        if self._status != "BOOKED":
            raise DomainRuleViolationException(
                message=f"Lịch hẹn ở trạng thái '{self._status}' không thể thực hiện Check-in.",
                code="CHECKIN_001"
            )
        
        self._status = "CHECKED_IN"
        self._queue_number = queue_number
        self._version += 1

        # Record Domain Event
        from src.domain.events.appointment_events import AppointmentCheckedInEvent
        event = AppointmentCheckedInEvent(
            tenant_id=self._tenant_id,
            appointment_id=self.id,
            ticket_code=self._ticket_code,
            queue_number=queue_number,
            checked_in_at=datetime.now(timezone.utc).isoformat()
        )
        self._domain_events.append(event)

    def call_to_counter(self, counter_id: str) -> None:
        if self._status not in ["CHECKED_IN", "CALLING"]:
            raise DomainRuleViolationException(
                message=f"Không thể gọi số thứ tự ở trạng thái '{self._status}'. Công dân phải thực hiện Check-in trước.",
                code="QUEUE_001"
            )
        self._status = "CALLING"
        self._version += 1

        from src.domain.events.appointment_events import CitizenCalledEvent
        self._domain_events.append(CitizenCalledEvent(
            tenant_id=self._tenant_id,
            appointment_id=self.id,
            queue_number=self.queue_number or "",
            counter_id=counter_id
        ))

    def start_serving(self) -> None:
        if self._status != "CALLING":
            raise DomainRuleViolationException(
                message=f"Chỉ có thể bắt đầu phục vụ khi công dân đã được gọi (CALLING). Trạng thái hiện tại: '{self._status}'.",
                code="QUEUE_002"
            )
        self._status = "IN_SERVICE"
        self._version += 1

        from src.domain.events.appointment_events import ServingStartedEvent
        self._domain_events.append(ServingStartedEvent(
            tenant_id=self._tenant_id,
            appointment_id=self.id,
            queue_number=self.queue_number or ""
        ))

    def complete_serving(self) -> None:
        if self._status != "IN_SERVICE":
            raise DomainRuleViolationException(
                message=f"Chỉ có thể hoàn thành khi hồ sơ đang được xử lý (IN_SERVICE). Trạng thái hiện tại: '{self._status}'.",
                code="QUEUE_003"
            )
        self._status = "COMPLETED"
        self._version += 1

        from src.domain.events.appointment_events import ServingCompletedEvent
        self._domain_events.append(ServingCompletedEvent(
            tenant_id=self._tenant_id,
            appointment_id=self.id,
            queue_number=self.queue_number or ""
        ))

    def mark_no_show(self) -> None:
        if self._status not in ["CALLING", "CHECKED_IN"]:
            raise DomainRuleViolationException(
                message=f"Không thể đánh dấu vắng mặt đối với lịch hẹn ở trạng thái '{self._status}'.",
                code="QUEUE_004"
            )
        self._status = "NO_SHOW"
        self._version += 1

        from src.domain.events.appointment_events import CitizenNoShowEvent
        self._domain_events.append(CitizenNoShowEvent(
            tenant_id=self._tenant_id,
            appointment_id=self.id,
            queue_number=self.queue_number or ""
        ))

    def release_domain_events(self) -> List[Any]:
        events = list(self._domain_events)
        self._domain_events.clear()
        return events
