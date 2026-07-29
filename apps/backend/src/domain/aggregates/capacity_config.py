from dataclasses import dataclass
from datetime import date
from typing import List

@dataclass
class CapacityPolicy:
    tenant_id: str
    max_slots_per_window: int = 5
    slot_duration_minutes: int = 30
    booking_advance_days: int = 14
    max_active_bookings_per_citizen: int = 2

@dataclass
class Holiday:
    tenant_id: str
    holiday_date: date
    description: str
