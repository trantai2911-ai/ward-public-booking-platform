from src.infrastructure.persistence.appointment_repository import InMemoryAppointmentRepository
from src.infrastructure.persistence.slot_repository import InMemorySlotRepository
from src.infrastructure.persistence.outbox_repository import InMemoryOutboxRepository
from src.infrastructure.persistence.unit_of_work import InMemoryUnitOfWork
from src.infrastructure.messaging.outbox_worker import OutboxRelayWorker
from src.application.commands.create_appointment import CreateAppointmentCommandHandler
from src.application.commands.checkin_appointment import CheckInAppointmentCommandHandler
from src.application.commands.manage_queue import ManageQueueCommandHandler
from src.application.commands.manage_admin import ManageAdminCommandHandler
from src.application.commands.manage_identity import ManageIdentityCommandHandler
from src.application.queries.get_available_slots import GetAvailableSlotsQueryHandler
from src.application.queries.get_procedures import GetProceduresQueryHandler
from src.application.queries.get_reporting_analytics import GetReportingAnalyticsQueryHandler

class Container:
    def __init__(self):
        self.appointment_repo = InMemoryAppointmentRepository()
        self.slot_repo = InMemorySlotRepository()
        self.outbox_repo = InMemoryOutboxRepository()
        self.uow = InMemoryUnitOfWork()
        self.outbox_worker = OutboxRelayWorker(self.outbox_repo)

        self.get_procedures_handler = GetProceduresQueryHandler()
        self.get_available_slots_handler = GetAvailableSlotsQueryHandler(self.slot_repo)
        self.create_appointment_handler = CreateAppointmentCommandHandler(
            appointment_repo=self.appointment_repo,
            slot_repo=self.slot_repo,
            outbox_repo=self.outbox_repo,
            uow=self.uow
        )
        self.check_in_appointment_handler = CheckInAppointmentCommandHandler(
            appointment_repo=self.appointment_repo,
            outbox_repo=self.outbox_repo,
            uow=self.uow
        )
        self.manage_queue_handler = ManageQueueCommandHandler(
            appointment_repo=self.appointment_repo,
            outbox_repo=self.outbox_repo,
            uow=self.uow
        )
        self.manage_admin_handler = ManageAdminCommandHandler(uow=self.uow)
        self.manage_identity_handler = ManageIdentityCommandHandler(uow=self.uow)
        self.get_reporting_analytics_handler = GetReportingAnalyticsQueryHandler(
            appointment_repo=self.appointment_repo,
            outbox_worker=self.outbox_worker
        )

container = Container()
