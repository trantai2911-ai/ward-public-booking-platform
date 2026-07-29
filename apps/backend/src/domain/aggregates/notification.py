from datetime import datetime, timezone
from dataclasses import dataclass, field
from typing import List, Protocol, Dict, Any
from src.domain.exceptions.base import DomainRuleViolationException

@dataclass
class NotificationTemplate:
    template_id: str
    tenant_id: str
    event_type: str
    channel: str  # SMS, EMAIL, WEB, PUSH
    title_template: str
    content_template: str
    status: str = "ACTIVE"

@dataclass
class Notification:
    notification_id: str
    tenant_id: str
    event_id: str
    event_type: str
    recipient: str
    channel: str
    title: str
    content: str
    status: str = "PENDING"  # PENDING, DELIVERED, FAILED, RETRYING, DLQ
    retry_count: int = 0
    max_retries: int = 3
    error_message: str | None = None
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    delivered_at: str | None = None

    def mark_delivered(self) -> None:
        self.status = "DELIVERED"
        self.delivered_at = datetime.now(timezone.utc).isoformat()

    def mark_failed(self, error: str) -> None:
        self.retry_count += 1
        self.error_message = error
        if self.retry_count >= self.max_retries:
            self.status = "DLQ"  # Dead Letter Queue
        else:
            self.status = "RETRYING"

class INotificationProvider(Protocol):
    """Outbound Port Interface for Notification Providers (SMS, Email, Web)"""
    async def send(self, notification: Notification) -> bool:
        ...
