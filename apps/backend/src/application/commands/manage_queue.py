from dataclasses import dataclass
from src.domain.repositories.appointment_repository import IAppointmentRepository
from src.application.common.outbox import IOutboxRepository
from src.application.common.unit_of_work import IUnitOfWork
from src.domain.exceptions.base import DomainRuleViolationException

@dataclass(frozen=True)
class CallNextCitizenCommand:
    tenant_id: str
    counter_id: str
    appointment_id: str | None = None  # Specific ID or call next in line

@dataclass(frozen=True)
class StartServiceCommand:
    tenant_id: str
    appointment_id: str

@dataclass(frozen=True)
class CompleteServiceCommand:
    tenant_id: str
    appointment_id: str

@dataclass(frozen=True)
class MarkNoShowCommand:
    tenant_id: str
    appointment_id: str

class ManageQueueCommandHandler:
    def __init__(
        self,
        appointment_repo: IAppointmentRepository,
        outbox_repo: IOutboxRepository,
        uow: IUnitOfWork
    ):
        self._appointment_repo = appointment_repo
        self._outbox_repo = outbox_repo
        self._uow = uow

    async def call_next(self, command: CallNextCitizenCommand):
        async with self._uow:
            if command.appointment_id:
                appointment = await self._appointment_repo.find_by_id(command.appointment_id, command.tenant_id)
            else:
                waiting_list = await self._appointment_repo.find_queue_entries(command.tenant_id, ["CHECKED_IN"])
                if not waiting_list:
                    raise DomainRuleViolationException("Không có công dân nào đang chờ tiếp đón trong hàng đợi.", "QUEUE_EMPTY")
                appointment = waiting_list[0]

            if not appointment:
                raise DomainRuleViolationException("Không tìm thấy thông tin lượt xếp hàng.", "QUEUE_NOT_FOUND")

            appointment.call_to_counter(command.counter_id)
            await self._appointment_repo.save(appointment)

            for evt in appointment.release_domain_events():
                await self._outbox_repo.save_event(command.tenant_id, "Appointment", appointment.id, evt.event_type, evt)

            await self._uow.commit()
            return {
                "appointment_id": appointment.id,
                "queue_number": appointment.queue_number,
                "citizen_name": appointment.citizen_name,
                "procedure_name": appointment.procedure_name,
                "status": appointment.status,
                "counter_id": command.counter_id
            }

    async def start_service(self, command: StartServiceCommand):
        async with self._uow:
            appointment = await self._appointment_repo.find_by_id(command.appointment_id, command.tenant_id)
            if not appointment:
                raise DomainRuleViolationException("Không tìm thấy lượt xếp hàng.", "QUEUE_NOT_FOUND")

            appointment.start_serving()
            await self._appointment_repo.save(appointment)

            for evt in appointment.release_domain_events():
                await self._outbox_repo.save_event(command.tenant_id, "Appointment", appointment.id, evt.event_type, evt)

            await self._uow.commit()
            return {
                "appointment_id": appointment.id,
                "queue_number": appointment.queue_number,
                "status": appointment.status
            }

    async def complete_service(self, command: CompleteServiceCommand):
        async with self._uow:
            appointment = await self._appointment_repo.find_by_id(command.appointment_id, command.tenant_id)
            if not appointment:
                raise DomainRuleViolationException("Không tìm thấy lượt xếp hàng.", "QUEUE_NOT_FOUND")

            appointment.complete_serving()
            await self._appointment_repo.save(appointment)

            for evt in appointment.release_domain_events():
                await self._outbox_repo.save_event(command.tenant_id, "Appointment", appointment.id, evt.event_type, evt)

            await self._uow.commit()
            return {
                "appointment_id": appointment.id,
                "queue_number": appointment.queue_number,
                "status": appointment.status
            }

    async def mark_no_show(self, command: MarkNoShowCommand):
        async with self._uow:
            appointment = await self._appointment_repo.find_by_id(command.appointment_id, command.tenant_id)
            if not appointment:
                raise DomainRuleViolationException("Không tìm thấy lượt xếp hàng.", "QUEUE_NOT_FOUND")

            appointment.mark_no_show()
            await self._appointment_repo.save(appointment)

            for evt in appointment.release_domain_events():
                await self._outbox_repo.save_event(command.tenant_id, "Appointment", appointment.id, evt.event_type, evt)

            await self._uow.commit()
            return {
                "appointment_id": appointment.id,
                "queue_number": appointment.queue_number,
                "status": appointment.status
            }
