from typing import Protocol, Any

class IOutboxRepository(Protocol):
    async def save_event(self, tenant_id: str, aggregate_type: str, aggregate_id: str, event_type: str, event_data: Any) -> None:
        ...
