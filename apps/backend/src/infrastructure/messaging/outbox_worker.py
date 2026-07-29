import uuid
import asyncio
import structlog
from datetime import datetime, timezone
from typing import List, Dict
from src.domain.aggregates.notification import Notification, NotificationTemplate
from src.infrastructure.messaging.notification_providers import (
    MockSMSNotificationProvider,
    MockEmailNotificationProvider,
    MockWebNotificationProvider
)

logger = structlog.get_logger()

class OutboxRelayWorker:
    """
    Transactional Outbox Relay Polling Worker.
    Consumes Outbox Event Log, compiles Notification Templates, and dispatches to multi-channel providers.
    Provides Idempotency, Retry Policy, Dead Letter Queue (DLQ), and Health Status.
    """
    def __init__(self, outbox_repo):
        self._outbox_repo = outbox_repo
        self._sms_provider = MockSMSNotificationProvider()
        self._email_provider = MockEmailNotificationProvider()
        self._web_provider = MockWebNotificationProvider()

        self._processed_event_ids: set[str] = set()
        self._notifications_log: List[Notification] = []
        self._templates_store: Dict[str, NotificationTemplate] = {}
        self._init_templates()

        self.is_running = False
        self.total_processed = 0
        self.total_failed = 0
        self.dlq_count = 0

    def _init_templates(self):
        t1 = NotificationTemplate(
            template_id="tmpl-01",
            tenant_id="VN-HCI-P01",
            event_type="gov.vn.hanhchinhcong.appointment.confirmed",
            channel="SMS",
            title_template="Xác nhận lịch hẹn UBND Phường",
            content_template="Xin chào {citizen_name}, lịch hẹn {ticket_code} làm {procedure_code} đã tạo thành công."
        )
        t2 = NotificationTemplate(
            template_id="tmpl-02",
            tenant_id="VN-HCI-P01",
            event_type="gov.vn.hanhchinhcong.queue.citizen_called",
            channel="WEB",
            title_template="🔊 Mời vào Quầy Phục vụ",
            content_template="Kính mời số {queue_number} đến Quầy số {counter_id} để thực hiện hồ sơ."
        )
        self._templates_store[t1.event_type] = t1
        self._templates_store[t2.event_type] = t2

    async def process_outbox_batch(self) -> int:
        """Polls unprocessing events from Outbox log and dispatches notifications"""
        events = [e for e in getattr(self._outbox_repo, "events_log", []) if not e.get("processed", False)]
        processed_count = 0

        for event in events:
            evt_id = event["payload"].get("event_id", str(uuid.uuid4()))

            # 1. Idempotency Check
            if evt_id in self._processed_event_ids:
                event["processed"] = True
                continue

            evt_type = event["event_type"]
            tenant_id = event["tenant_id"]
            payload = event["payload"]

            # 2. Template Match & Parameter Substitution
            template = self._templates_store.get(evt_type)
            if template:
                citizen_name = payload.get("citizen_name", "Công dân")
                ticket_code = payload.get("ticket_code", "")
                procedure_code = payload.get("procedure_code", "")
                queue_number = payload.get("queue_number", "")
                counter_id = payload.get("counter_id", "01")

                content = template.content_template.format(
                    citizen_name=citizen_name,
                    ticket_code=ticket_code,
                    procedure_code=procedure_code,
                    queue_number=queue_number,
                    counter_id=counter_id
                )

                notification = Notification(
                    notification_id=str(uuid.uuid4()),
                    tenant_id=tenant_id,
                    event_id=evt_id,
                    event_type=evt_type,
                    recipient=payload.get("citizen_cccd", "CITIZEN"),
                    channel=template.channel,
                    title=template.title_template,
                    content=content,
                    status="PENDING"
                )

                # 3. Channel Provider Dispatch
                success = False
                if template.channel == "SMS":
                    success = await self._sms_provider.send(notification)
                elif template.channel == "EMAIL":
                    success = await self._email_provider.send(notification)
                else:
                    success = await self._web_provider.send(notification)

                if success:
                    notification.mark_delivered()
                    self.total_processed += 1
                else:
                    notification.mark_failed("Delivery failed")
                    self.total_failed += 1
                    if notification.status == "DLQ":
                        self.dlq_count += 1

                self._notifications_log.append(notification)

            # Mark Event Processed in Outbox Log
            event["processed"] = True
            self._processed_event_ids.add(evt_id)
            processed_count += 1

        return processed_count

    def list_history(self, tenant_id: str) -> List[Notification]:
        return [n for n in self._notifications_log if n.tenant_id == tenant_id]

    def list_templates(self, tenant_id: str) -> List[NotificationTemplate]:
        return [t for t in self._templates_store.values() if t.tenant_id == tenant_id]
