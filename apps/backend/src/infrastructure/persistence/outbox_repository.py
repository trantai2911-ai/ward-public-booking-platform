import json
from typing import Any, List, Dict
from dataclasses import asdict
from src.application.common.outbox import IOutboxRepository

class InMemoryOutboxRepository(IOutboxRepository):
    """
    Outbox Repository storing Domain Events for Transactional Outbox Pattern.
    """
    def __init__(self):
        self.events_log: List[Dict[str, Any]] = []

    async def save_event(self, tenant_id: str, aggregate_type: str, aggregate_id: str, event_type: str, event_data: Any) -> None:
        record = {
            "tenant_id": tenant_id,
            "aggregate_type": aggregate_type,
            "aggregate_id": aggregate_id,
            "event_type": event_type,
            "payload": asdict(event_data) if hasattr(event_data, "__dataclass_fields__") else event_data,
            "processed": False
        }
        self.events_log.append(record)
