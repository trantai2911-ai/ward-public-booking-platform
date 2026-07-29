import json
import base64
from datetime import datetime, time, date
from dataclasses import dataclass
from src.domain.aggregates.appointment import Appointment
from src.domain.value_objects.slot_window import SlotWindow
from src.domain.repositories.appointment_repository import IAppointmentRepository
from src.domain.repositories.slot_repository import ISlotRepository
from src.application.common.outbox import IOutboxRepository
from src.application.common.unit_of_work import IUnitOfWork
from src.domain.exceptions.base import DomainRuleViolationException

@dataclass(frozen=True)
class CreateAppointmentCommand:
    tenant_id: str
    citizen_cccd: str
    citizen_name: str
    procedure_id: str
    procedure_name: str
    procedure_code: str
    slot_id: str
    booking_date: date
    start_time_str: str
    end_time_str: str

@dataclass(frozen=True)
class CreateAppointmentResponse:
    appointment_id: str
    ticket_code: str
    citizen_cccd: str
    citizen_name: str
    procedure_name: str
    slot_window: str
    qr_signed_jws: str
    status: str
    created_at: str

class CreateAppointmentCommandHandler:
    def __init__(
        self,
        appointment_repo: IAppointmentRepository,
        slot_repo: ISlotRepository,
        outbox_repo: IOutboxRepository,
        uow: IUnitOfWork
    ):
        self._appointment_repo = appointment_repo
        self._slot_repo = slot_repo
        self._outbox_repo = outbox_repo
        self._uow = uow

    async def handle(self, command: CreateAppointmentCommand) -> CreateAppointmentResponse:
        async with self._uow:
            # 1. Quota Check (Max 2 active BOOKED appointments)
            active_bookings = await self._appointment_repo.find_active_by_citizen(command.citizen_cccd, command.tenant_id)
            if len(active_bookings) >= 2:
                raise DomainRuleViolationException(
                    message="Công dân đã có 02 lịch hẹn đang chờ. Không thể đăng ký thêm theo quy định.",
                    code="BOOK_002"
                )

            # 2. Reserve Capacity in Slot
            reserved = await self._slot_repo.reserve_capacity(command.slot_id, command.tenant_id)
            if not reserved:
                raise DomainRuleViolationException(
                    message="Rất tiếc, khung giờ này vừa hết lượt tiếp nhận. Vui lòng chọn khung giờ khác.",
                    code="BOOK_001"
                )

            # 3. Generate Ticket Code & Signed QR JWS
            random_suffix = int(datetime.now().timestamp() * 1000) % 9000 + 1000
            date_str = command.booking_date.strftime("%Y%m%d")
            ticket_code = f"HCP-{date_str}-{random_suffix}"

            # Mock Cryptographic Signed JWS Payload
            header = base64.urlsafe_b64encode(json.dumps({"alg": "RS256", "typ": "JWT"}).encode()).decode().rstrip("=")
            payload_data = {
                "ticket_code": ticket_code,
                "cccd": command.citizen_cccd,
                "name": command.citizen_name,
                "procedure": command.procedure_code,
                "date": command.booking_date.isoformat(),
                "slot": f"{command.start_time_str} - {command.end_time_str}"
            }
            payload = base64.urlsafe_b64encode(json.dumps(payload_data).encode()).decode().rstrip("=")
            sig = base64.urlsafe_b64encode(f"sig_{ticket_code}".encode()).decode().rstrip("=")
            qr_jws = f"{header}.{payload}.{sig}"

            # 4. Construct SlotWindow & Aggregate Root
            start_t = time.fromisoformat(command.start_time_str)
            end_t = time.fromisoformat(command.end_time_str)
            slot_window = SlotWindow(slot_date=command.booking_date, start_time=start_t, end_time=end_t)

            appointment = Appointment.create(
                tenant_id=command.tenant_id,
                citizen_cccd=command.citizen_cccd,
                citizen_name=command.citizen_name,
                procedure_id=command.procedure_id,
                procedure_name=command.procedure_name,
                procedure_code=command.procedure_code,
                slot_id=command.slot_id,
                slot_window=slot_window,
                ticket_code=ticket_code,
                qr_signed_jws=qr_jws
            )

            # 5. Persist Aggregate
            await self._appointment_repo.save(appointment)

            # 6. Outbox Pattern Domain Event Transactional Commit
            events = appointment.release_domain_events()
            for evt in events:
                await self._outbox_repo.save_event(
                    tenant_id=command.tenant_id,
                    aggregate_type="Appointment",
                    aggregate_id=appointment.id,
                    event_type=evt.event_type,
                    event_data=evt
                )

            await self._uow.commit()

            return CreateAppointmentResponse(
                appointment_id=appointment.id,
                ticket_code=appointment.ticket_code,
                citizen_cccd=appointment.citizen_cccd,
                citizen_name=appointment.citizen_name,
                procedure_name=appointment.procedure_name,
                slot_window=str(appointment.slot_window),
                qr_signed_jws=appointment.qr_signed_jws,
                status=appointment.status,
                created_at=appointment.created_at.isoformat()
            )
