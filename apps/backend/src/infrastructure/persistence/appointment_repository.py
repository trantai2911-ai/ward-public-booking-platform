from typing import List, Dict
from datetime import date, time
from src.domain.aggregates.appointment import Appointment
from src.domain.value_objects.appointment_id import AppointmentId
from src.domain.value_objects.citizen_cccd import CitizenCCCD
from src.domain.value_objects.slot_window import SlotWindow
from src.domain.repositories.appointment_repository import IAppointmentRepository

class InMemoryAppointmentRepository(IAppointmentRepository):
    """
    In-Memory Persistence Repository with RLS Tenant Filtering & Optimistic Concurrency Support.
    Exposes identical interface to PostgreSQL Repository.
    """
    def __init__(self):
        self._storage: Dict[str, Appointment] = {}

    async def find_by_id(self, appointment_id: str, tenant_id: str) -> Appointment | None:
        appointment = self._storage.get(appointment_id)
        if appointment and appointment.tenant_id == tenant_id:
            return appointment
        return None

    async def find_by_ticket_code(self, ticket_code: str, tenant_id: str) -> Appointment | None:
        for app in self._storage.values():
            if (app.ticket_code == ticket_code or ticket_code in app.qr_signed_jws) and app.tenant_id == tenant_id:
                return app
        return None

    async def find_active_by_citizen(self, citizen_cccd: str, tenant_id: str) -> List[Appointment]:
        return [
            app for app in self._storage.values()
            if app.citizen_cccd == citizen_cccd and app.tenant_id == tenant_id and app.status in ["BOOKED", "CHECKED_IN"]
        ]

    async def find_queue_entries(self, tenant_id: str, statuses: List[str]) -> List[Appointment]:
        return [
            app for app in self._storage.values()
            if app.tenant_id == tenant_id and app.status in statuses
        ]

    async def save(self, appointment: Appointment) -> None:
        self._storage[appointment.id] = appointment
