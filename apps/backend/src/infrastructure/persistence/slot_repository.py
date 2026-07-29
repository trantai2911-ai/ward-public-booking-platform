from typing import List, Dict
from datetime import date, time, datetime
from src.domain.repositories.slot_repository import ISlotRepository, SlotData

class InMemorySlotRepository(ISlotRepository):
    """
    In-Memory Slot Capacity Repository simulating PostgreSQL Atomic Capacity Updates & Locking.
    """
    def __init__(self):
        self._slots_capacity: Dict[str, int] = {}
        # Pre-seed standard slots
        self._standard_slots = [
            ("08:00", "08:30"),
            ("08:30", "09:00"),
            ("09:00", "09:30"),
            ("09:30", "10:00"),
            ("10:00", "10:30"),
            ("10:30", "11:00"),
            ("13:30", "14:00"),
            ("14:00", "14:30"),
            ("14:30", "15:00"),
            ("15:00", "15:30"),
            ("15:30", "16:00"),
            ("16:00", "16:30"),
        ]

    async def find_available_slots(self, tenant_id: str, procedure_id: str, slot_date: date) -> List[SlotData]:
        result = []
        max_cap = 5
        for idx, (s_time, e_time) in enumerate(self._standard_slots):
            slot_id = f"slot-{tenant_id}-{procedure_id}-{slot_date.strftime('%Y%m%d')}-{idx}"
            booked = self._slots_capacity.get(slot_id, 0)
            result.append(SlotData(
                slot_id=slot_id,
                tenant_id=tenant_id,
                slot_date=slot_date,
                start_time_str=s_time,
                end_time_str=e_time,
                max_capacity=max_cap,
                booked_count=booked,
                available=booked < max_cap
            ))
        return result

    async def reserve_capacity(self, slot_id: str, tenant_id: str) -> bool:
        current_booked = self._slots_capacity.get(slot_id, 0)
        if current_booked >= 5:
            return False
        self._slots_capacity[slot_id] = current_booked + 1
        return True
