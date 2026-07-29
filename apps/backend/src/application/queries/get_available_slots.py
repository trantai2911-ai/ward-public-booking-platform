from datetime import date
from dataclasses import dataclass
from typing import List
from src.domain.repositories.slot_repository import ISlotRepository, SlotData

@dataclass(frozen=True)
class GetAvailableSlotsQuery:
    tenant_id: str
    procedure_id: str
    slot_date: date

class GetAvailableSlotsQueryHandler:
    def __init__(self, slot_repo: ISlotRepository):
        self._slot_repo = slot_repo

    async def handle(self, query: GetAvailableSlotsQuery) -> List[SlotData]:
        return await self._slot_repo.find_available_slots(query.tenant_id, query.procedure_id, query.slot_date)
