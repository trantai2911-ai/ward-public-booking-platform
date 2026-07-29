from datetime import date
from fastapi import APIRouter, Request, Query, HTTPException
from src.core.di import container
from src.application.queries.get_available_slots import GetAvailableSlotsQuery

router = APIRouter(prefix="/slots", tags=["Available Slots"])

@router.get("/available")
async def get_available_slots(
    request: Request,
    procedure_id: str = Query(..., description="Mã thủ tục"),
    slot_date: str = Query(..., description="Ngày đăng ký (YYYY-MM-DD)")
):
    try:
        parsed_date = date.fromisoformat(slot_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Định dạng ngày không hợp lệ. Sử dụng YYYY-MM-DD")

    tenant_id = request.state.tenant_id
    query = GetAvailableSlotsQuery(tenant_id=tenant_id, procedure_id=procedure_id, slot_date=parsed_date)
    slots = await container.get_available_slots_handler.handle(query)
    
    return {
        "data": slots,
        "meta": {"tenant_id": tenant_id, "total": len(slots)}
    }
