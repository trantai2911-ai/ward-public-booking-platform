from pydantic import BaseModel, Field
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container
from src.application.commands.manage_queue import (
    CallNextCitizenCommand,
    StartServiceCommand,
    CompleteServiceCommand,
    MarkNoShowCommand
)
from src.domain.exceptions.base import DomainRuleViolationException

router = APIRouter(prefix="/queue", tags=["Queue Management Engine"])

class CallNextRequest(BaseModel):
    counter_id: str = Field(default="COUNTER-01", example="COUNTER-01")
    appointment_id: str | None = Field(default=None, example="app-01")

class ActionQueueRequest(BaseModel):
    appointment_id: str = Field(..., example="app-01")

@router.get("/waiting")
async def get_waiting_queue(request: Request):
    tenant_id = request.state.tenant_id
    entries = await container.appointment_repo.find_queue_entries(tenant_id, ["CHECKED_IN", "CALLING"])
    return {
        "data": [
            {
                "appointment_id": e.id,
                "ticket_code": e.ticket_code,
                "queue_number": e.queue_number,
                "citizen_name": e.citizen_name,
                "procedure_name": e.procedure_name,
                "status": e.status
            }
            for e in entries
        ],
        "meta": {"tenant_id": tenant_id, "total": len(entries)}
    }

@router.get("/current")
async def get_current_serving(request: Request):
    tenant_id = request.state.tenant_id
    entries = await container.appointment_repo.find_queue_entries(tenant_id, ["CALLING", "IN_SERVICE"])
    return {
        "data": [
            {
                "appointment_id": e.id,
                "ticket_code": e.ticket_code,
                "queue_number": e.queue_number,
                "citizen_name": e.citizen_name,
                "procedure_name": e.procedure_name,
                "status": e.status
            }
            for e in entries
        ],
        "meta": {"tenant_id": tenant_id, "total": len(entries)}
    }

@router.post("/call", status_code=status.HTTP_200_OK)
async def call_next_citizen(request: Request, body: CallNextRequest):
    tenant_id = request.state.tenant_id
    cmd = CallNextCitizenCommand(tenant_id=tenant_id, counter_id=body.counter_id, appointment_id=body.appointment_id)
    try:
        res = await container.manage_queue_handler.call_next(cmd)
        return {"status": 200, "message": "Đã phát lệnh gọi lượt công dân vào quầy phục vụ", "data": res}
    except DomainRuleViolationException as exc:
        raise HTTPException(status_code=422, detail={"title": "Lỗi Gọi Số Hàng Đợi", "detail": exc.message, "code": exc.code})

@router.post("/start-service", status_code=status.HTTP_200_OK)
async def start_service(request: Request, body: ActionQueueRequest):
    tenant_id = request.state.tenant_id
    cmd = StartServiceCommand(tenant_id=tenant_id, appointment_id=body.appointment_id)
    try:
        res = await container.manage_queue_handler.start_service(cmd)
        return {"status": 200, "message": "Bắt đầu phục vụ hồ sơ", "data": res}
    except DomainRuleViolationException as exc:
        raise HTTPException(status_code=422, detail={"title": "Lỗi Phục Vụ Hàng Đợi", "detail": exc.message, "code": exc.code})

@router.post("/complete", status_code=status.HTTP_200_OK)
async def complete_service(request: Request, body: ActionQueueRequest):
    tenant_id = request.state.tenant_id
    cmd = CompleteServiceCommand(tenant_id=tenant_id, appointment_id=body.appointment_id)
    try:
        res = await container.manage_queue_handler.complete_service(cmd)
        return {"status": 200, "message": "Hoàn thành xử lý hồ sơ", "data": res}
    except DomainRuleViolationException as exc:
        raise HTTPException(status_code=422, detail={"title": "Lỗi Hoàn Thành", "detail": exc.message, "code": exc.code})

@router.post("/no-show", status_code=status.HTTP_200_OK)
async def mark_no_show(request: Request, body: ActionQueueRequest):
    tenant_id = request.state.tenant_id
    cmd = MarkNoShowCommand(tenant_id=tenant_id, appointment_id=body.appointment_id)
    try:
        res = await container.manage_queue_handler.mark_no_show(cmd)
        return {"status": 200, "message": "Đánh dấu công dân vắng mặt", "data": res}
    except DomainRuleViolationException as exc:
        raise HTTPException(status_code=422, detail={"title": "Lỗi Đánh Dấu Vắng Mặt", "detail": exc.message, "code": exc.code})
