from datetime import datetime, timezone
from dataclasses import dataclass
from src.domain.repositories.appointment_repository import IAppointmentRepository
from src.application.common.outbox import IOutboxRepository
from src.application.common.unit_of_work import IUnitOfWork
from src.domain.exceptions.base import DomainRuleViolationException

@dataclass(frozen=True)
class CheckInAppointmentCommand:
    tenant_id: str
    ticket_code_or_qr: str
    counter_id: str = "COUNTER-01"
    officer_id: str = "OFFICER-01"

@dataclass(frozen=True)
class CheckInAppointmentResponse:
    appointment_id: str
    ticket_code: str
    citizen_name: str
    citizen_cccd: str
    procedure_name: str
    queue_number: str
    status: str
    checked_in_at: str

class CheckInAppointmentCommandHandler:
    _global_queue_seq = 15  # Starting sequence counter for the day

    def __init__(
        self,
        appointment_repo: IAppointmentRepository,
        outbox_repo: IOutboxRepository,
        uow: IUnitOfWork
    ):
        self._appointment_repo = appointment_repo
        self._outbox_repo = outbox_repo
        self._uow = uow

    async def handle(self, command: CheckInAppointmentCommand) -> CheckInAppointmentResponse:
        async with self._uow:
            # 1. Lookup Appointment by Ticket Code or QR JWS Payload
            appointment = await self._appointment_repo.find_by_ticket_code(
                ticket_code=command.ticket_code_or_qr,
                tenant_id=command.tenant_id
            )

            if not appointment:
                raise DomainRuleViolationException(
                    message="Không tìm thấy phiếu hẹn phù hợp với Mã QR hoặc Mã tra cứu này.",
                    code="CHECKIN_002"
                )

            # 2. Generate Next Queue Number (STT-XXX)
            CheckInAppointmentCommandHandler._global_queue_seq += 1
            queue_number = f"STT-{CheckInAppointmentCommandHandler._global_queue_seq:03d}"

            # 3. Domain Aggregate State Transition Invariant
            appointment.check_in(queue_number=queue_number)

            # 4. Save Updated Aggregate
            await self._appointment_repo.save(appointment)

            # 5. Outbox Event Transactional Commit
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

            return CheckInAppointmentResponse(
                appointment_id=appointment.id,
                ticket_code=appointment.ticket_code,
                citizen_name=appointment.citizen_name,
                citizen_cccd=appointment.citizen_cccd,
                procedure_name=appointment.procedure_name,
                queue_number=queue_number,
                status=appointment.status,
                checked_in_at=datetime.now(timezone.utc).isoformat()
            )
