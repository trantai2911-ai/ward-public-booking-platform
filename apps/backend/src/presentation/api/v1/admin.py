from typing import List
from datetime import date
from pydantic import BaseModel, Field
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container
from src.application.commands.manage_admin import (
    CreateProcedureCommand,
    UpdateProcedureCommand,
    ConfigureCapacityCommand,
    AddHolidayCommand
)

router = APIRouter(prefix="/admin", tags=["Administrative Console"])

class CreateProcedureRequest(BaseModel):
    code: str = Field(..., example="TP-03")
    name: str = Field(..., example="Đăng ký khai tử")
    category: str = Field(..., example="Tư pháp - Hộ tịch")
    description: str = Field(..., example="Đăng ký khai tử cho công dân")
    processing_days: int = Field(..., example=1)
    fee: float = Field(..., example=0.0)
    required_docs: List[str] = Field(..., example=["Giấy báo tử", "CCCD người đi khai tử"])

class CapacityRequest(BaseModel):
    max_slots_per_window: int = Field(default=5, example=5)
    slot_duration_minutes: int = Field(default=30, example=30)
    booking_advance_days: int = Field(default=14, example=14)
    max_active_bookings_per_citizen: int = Field(default=2, example=2)

class HolidayRequest(BaseModel):
    holiday_date: date = Field(..., example="2026-09-02")
    description: str = Field(..., example="Quốc khánh nước CHXHCN Việt Nam")

@router.get("/procedures")
async def list_admin_procedures(request: Request):
    tenant_id = request.state.tenant_id
    data = await container.manage_admin_handler.list_procedures(tenant_id)
    return {"data": data, "meta": {"tenant_id": tenant_id, "total": len(data)}}

@router.post("/procedures", status_code=status.HTTP_201_CREATED)
async def create_admin_procedure(request: Request, body: CreateProcedureRequest):
    tenant_id = request.state.tenant_id
    cmd = CreateProcedureCommand(
        tenant_id=tenant_id,
        code=body.code,
        name=body.name,
        category=body.category,
        description=body.description,
        processing_days=body.processing_days,
        fee=body.fee,
        required_docs=body.required_docs
    )
    res = await container.manage_admin_handler.create_procedure(cmd)
    return {"status": 201, "message": "Tạo mới thủ tục hành chính thành công", "data": res}

@router.get("/capacity")
async def get_capacity_policy(request: Request):
    tenant_id = request.state.tenant_id
    res = await container.manage_admin_handler.get_capacity(tenant_id)
    return {"data": res}

@router.put("/capacity")
async def configure_capacity_policy(request: Request, body: CapacityRequest):
    tenant_id = request.state.tenant_id
    cmd = ConfigureCapacityCommand(
        tenant_id=tenant_id,
        max_slots_per_window=body.max_slots_per_window,
        slot_duration_minutes=body.slot_duration_minutes,
        booking_advance_days=body.booking_advance_days,
        max_active_bookings_per_citizen=body.max_active_bookings_per_citizen
    )
    res = await container.manage_admin_handler.configure_capacity(cmd)
    return {"status": 200, "message": "Cập nhật cấu hình năng lực tiếp nhận thành công", "data": res}

@router.get("/holidays")
async def list_holidays(request: Request):
    tenant_id = request.state.tenant_id
    res = await container.manage_admin_handler.list_holidays(tenant_id)
    return {"data": res}

@router.post("/holidays", status_code=status.HTTP_201_CREATED)
async def add_holiday(request: Request, body: HolidayRequest):
    tenant_id = request.state.tenant_id
    cmd = AddHolidayCommand(tenant_id=tenant_id, holiday_date=body.holiday_date, description=body.description)
    res = await container.manage_admin_handler.add_holiday(cmd)
    return {"status": 201, "message": "Thêm mới ngày nghỉ lễ thành công", "data": res}
