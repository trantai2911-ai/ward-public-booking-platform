import structlog
from src.domain.aggregates.notification import Notification, INotificationProvider

logger = structlog.get_logger()

class MockSMSNotificationProvider(INotificationProvider):
    async def send(self, notification: Notification) -> bool:
        logger.info(
            "[SMS Provider] Delivered SMS Notification",
            recipient=notification.recipient,
            content=notification.content,
            event_id=notification.event_id
        )
        return True

class MockEmailNotificationProvider(INotificationProvider):
    async def send(self, notification: Notification) -> bool:
        logger.info(
            "[Email Provider] Delivered Email Notification",
            recipient=notification.recipient,
            title=notification.title,
            event_id=notification.event_id
        )
        return True

class MockWebNotificationProvider(INotificationProvider):
    async def send(self, notification: Notification) -> bool:
        logger.info(
            "[Web Notification Provider] Pushed In-App Notification",
            recipient=notification.recipient,
            title=notification.title,
            event_id=notification.event_id
        )
        return True
