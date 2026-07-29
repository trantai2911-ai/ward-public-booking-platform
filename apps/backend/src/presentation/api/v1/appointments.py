from datetime import date
from pydantic import BaseModel, Field
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container
from src.application.commands.create_appointment import CreateAppointmentCommand
from src.domain.exceptions.base import DomainRuleViolationException

router = APIRouter(prefix="/appointments", tags=["Appointments Booking"])

class CreateAppointmentRequest(BaseModel):
    citizen_cccd: str = Field(..., example="001098012345")
    citizen_name: str = Field(..., example="NGUYỄN VĂN A")
    procedure_id: str = Field(..., example="proc-01")
    procedure_name: str = Field(..., example="Đăng ký kết hôn lần đầu")
    procedure_code: str = Field(..., example="TP-01")
    slot_id: str = Field(..., example="slot-01")
    booking_date: date = Field(..., example="2026-07-29")
    start_time: str = Field(..., example="08:30")
    end_time: str = Field(..., example="09:00")

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_appointment(request: Request, body: CreateAppointmentRequest):
    tenant_id = request.state.tenant_id
    command = CreateAppointmentCommand(
        tenant_id=tenant_id,
        citizen_cccd=body.citizen_cccd,
        citizen_name=body.citizen_name,
        procedure_id=body.procedure_id,
        procedure_name=body.procedure_name,
        procedure_code=body.procedure_code,
        slot_id=body.slot_id,
        booking_date=body.booking_date,
        start_time_str=body.start_time,
        end_time_str=body.end_time
    )

    try:
        result = await container.create_appointment_handler.handle(command)
        return {
            "status": 201,
            "message": "Đăng ký lịch hẹn thành công",
            "data": result
        }
    except DomainRuleViolationException as exc:
        # RFC 9457 Problem Details Exception Mapping
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "type": "https://hanhchinhcong.gov.vn/errors/" + exc.code.lower(),
                "title": "Vi phạm quy định nghiệp vụ đặt lịch",
                "status": 422,
                "detail": exc.message,
                "code": exc.code
            }
        )

@router.get("/{appointment_id}")
async def get_appointment(request: Request, appointment_id: str):
    tenant_id = request.state.tenant_id
    appointment = await container.appointment_repo.find_by_id(appointment_id, tenant_id)
    if not appointment:
        raise HTTPException(status_code=404, detail="Không tìm thấy thông tin lịch hẹn")
    return {
        "data": {
            "appointment_id": appointment.id,
            "ticket_code": appointment.ticket_code,
            "citizen_cccd": appointment.citizen_cccd,
            "citizen_name": appointment.citizen_name,
            "procedure_name": appointment.procedure_name,
            "slot_window": str(appointment.slot_window),
            "qr_signed_jws": appointment.qr_signed_jws,
            "status": appointment.status,
            "created_at": appointment.created_at.isoformat()
        }
    }
