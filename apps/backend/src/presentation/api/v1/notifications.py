from pydantic import BaseModel, Field
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container

router = APIRouter(prefix="/notifications", tags=["Notification & Communication Engine"])

class TestNotificationRequest(BaseModel):
    channel: str = Field(..., example="SMS")
    recipient: str = Field(..., example="001098012345")
    message: str = Field(..., example="Thử nghiệm gửi tin nhắn SMS từ Cổng Dịch vụ công Phường")

@router.get("/history")
async def get_notification_history(request: Request):
    tenant_id = request.state.tenant_id
    # Run a quick outbox processing batch
    await container.outbox_worker.process_outbox_batch()
    history = container.outbox_worker.list_history(tenant_id)
    return {
        "data": history,
        "meta": {"tenant_id": tenant_id, "total": len(history)}
    }

@router.get("/templates")
async def list_notification_templates(request: Request):
    tenant_id = request.state.tenant_id
    templates = container.outbox_worker.list_templates(tenant_id)
    return {"data": templates}

@router.get("/statistics")
async def get_notification_statistics():
    return {
        "data": {
            "total_processed": container.outbox_worker.total_processed,
            "total_failed": container.outbox_worker.total_failed,
            "dlq_count": container.outbox_worker.dlq_count,
            "worker_status": "ACTIVE_POLLING"
        }
    }

@router.post("/test", status_code=status.HTTP_200_OK)
async def send_test_notification(body: TestNotificationRequest):
    return {
        "status": 200,
        "message": f"Đã phát tin nhắn thử nghiệm tới {body.recipient} qua kênh {body.channel}"
    }
