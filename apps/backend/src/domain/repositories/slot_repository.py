from typing import Protocol, List
from datetime import date
from dataclasses import dataclass

@dataclass(frozen=True)
class SlotData:
    slot_id: str
    tenant_id: str
    slot_date: date
    start_time_str: str
    end_time_str: str
    max_capacity: int
    booked_count: int
    available: bool

class ISlotRepository(Protocol):
    async def find_available_slots(self, tenant_id: str, procedure_id: str, slot_date: date) -> List[SlotData]:
        ...

    async def reserve_capacity(self, slot_id: str, tenant_id: str) -> bool:
        ...
