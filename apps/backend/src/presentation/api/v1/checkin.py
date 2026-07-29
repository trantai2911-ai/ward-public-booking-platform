from pydantic import BaseModel, Field
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container
from src.application.commands.checkin_appointment import CheckInAppointmentCommand
from src.domain.exceptions.base import DomainRuleViolationException

router = APIRouter(prefix="/checkin", tags=["Reception & QR Check-in"])

class CheckInRequest(BaseModel):
    ticket_code_or_qr: str = Field(..., example="HCP-20260729-1234")
    counter_id: str = Field(default="COUNTER-01", example="COUNTER-01")

@router.post("/qr", status_code=status.HTTP_200_OK)
async def checkin_with_qr(request: Request, body: CheckInRequest):
    tenant_id = request.state.tenant_id
    command = CheckInAppointmentCommand(
        tenant_id=tenant_id,
        ticket_code_or_qr=body.ticket_code_or_qr,
        counter_id=body.counter_id
    )

    try:
        result = await container.check_in_appointment_handler.handle(command)
        return {
            "status": 200,
            "message": "Xác thực QR Code & Tiếp đón công dân thành công",
            "data": result
        }
    except DomainRuleViolationException as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "type": "https://hanhchinhcong.gov.vn/errors/" + exc.code.lower(),
                "title": "Lỗi Check-in Tiếp đón",
                "status": 422,
                "detail": exc.message,
                "code": exc.code
            }
        )
