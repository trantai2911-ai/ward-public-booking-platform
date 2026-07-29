from dataclasses import dataclass
from datetime import date, time

@dataclass(frozen=True)
class SlotWindow:
    slot_date: date
    start_time: time
    end_time: time

    def __str__(self) -> str:
        return f"{self.slot_date} ({self.start_time.strftime('%H:%M')} - {self.end_time.strftime('%H:%M')})"
