from typing import Protocol, List
from src.domain.aggregates.appointment import Appointment

class IAppointmentRepository(Protocol):
    async def find_by_id(self, appointment_id: str, tenant_id: str) -> Appointment | None:
        ...

    async def find_by_ticket_code(self, ticket_code: str, tenant_id: str) -> Appointment | None:
        ...

    async def find_active_by_citizen(self, citizen_cccd: str, tenant_id: str) -> List[Appointment]:
        ...

    async def find_queue_entries(self, tenant_id: str, statuses: List[str]) -> List[Appointment]:
        ...

    async def save(self, appointment: Appointment) -> None:
        ...
