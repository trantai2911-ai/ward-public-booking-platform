from dataclasses import dataclass
from typing import List
from datetime import date
from src.domain.aggregates.procedure import AdministrativeProcedure
from src.domain.aggregates.capacity_config import CapacityPolicy, Holiday
from src.application.common.unit_of_work import IUnitOfWork

@dataclass(frozen=True)
class CreateProcedureCommand:
    tenant_id: str
    code: str
    name: str
    category: str
    description: str
    processing_days: int
    fee: float
    required_docs: List[str]

@dataclass(frozen=True)
class UpdateProcedureCommand:
    tenant_id: str
    procedure_id: str
    name: str
    category: str
    description: str
    processing_days: int
    fee: float
    required_docs: List[str]

@dataclass(frozen=True)
class ConfigureCapacityCommand:
    tenant_id: str
    max_slots_per_window: int
    slot_duration_minutes: int
    booking_advance_days: int
    max_active_bookings_per_citizen: int

@dataclass(frozen=True)
class AddHolidayCommand:
    tenant_id: str
    holiday_date: date
    description: str

class ManageAdminCommandHandler:
    def __init__(self, uow: IUnitOfWork):
        self._uow = uow
        self._procedures_store: dict[str, AdministrativeProcedure] = {}
        self._capacity_store: dict[str, CapacityPolicy] = {}
        self._holidays_store: list[Holiday] = []

        # Seed initial data
        p1 = AdministrativeProcedure.create(
            procedure_id="proc-01",
            tenant_id="VN-HCI-P01",
            code="TP-01",
            name="Đăng ký kết hôn lần đầu",
            category="Tư pháp - Hộ tịch",
            description="Giải quyết đăng ký kết hôn cho công dân cư trú trên địa bàn phường",
            processing_days=1,
            fee=0.0,
            required_docs=["Tờ khai đăng ký kết hôn", "Giấy xác nhận tình trạng hôn nhân", "CCCD / VNeID Mức 2"]
        )
        self._procedures_store[p1.id] = p1

    async def create_procedure(self, command: CreateProcedureCommand):
        proc_id = f"proc-{len(self._procedures_store) + 1:02d}"
        proc = AdministrativeProcedure.create(
            procedure_id=proc_id,
            tenant_id=command.tenant_id,
            code=command.code,
            name=command.name,
            category=command.category,
            description=command.description,
            processing_days=command.processing_days,
            fee=command.fee,
            required_docs=command.required_docs
        )
        self._procedures_store[proc.id] = proc
        return {
            "procedure_id": proc.id,
            "code": proc.code,
            "name": proc.name,
            "status": proc.status
        }

    async def update_procedure(self, command: UpdateProcedureCommand):
        proc = self._procedures_store.get(command.procedure_id)
        if not proc:
            raise Exception("Không tìm thấy thủ tục")
        proc.update(
            name=command.name,
            category=command.category,
            description=command.description,
            processing_days=command.processing_days,
            fee=command.fee,
            required_docs=command.required_docs
        )
        return {"procedure_id": proc.id, "name": proc.name, "status": proc.status}

    async def list_procedures(self, tenant_id: str):
        return [
            {
                "id": p.id,
                "code": p.code,
                "name": p.name,
                "category": p.category,
                "description": p.description,
                "processing_days": p.processing_days,
                "fee": p.fee,
                "required_docs": p.required_docs,
                "status": p.status
            }
            for p in self._procedures_store.values()
            if p.tenant_id == tenant_id
        ]

    async def configure_capacity(self, command: ConfigureCapacityCommand):
        policy = CapacityPolicy(
            tenant_id=command.tenant_id,
            max_slots_per_window=command.max_slots_per_window,
            slot_duration_minutes=command.slot_duration_minutes,
            booking_advance_days=command.booking_advance_days,
            max_active_bookings_per_citizen=command.max_active_bookings_per_citizen
        )
        self._capacity_store[command.tenant_id] = policy
        return policy

    async def get_capacity(self, tenant_id: str):
        return self._capacity_store.get(tenant_id, CapacityPolicy(tenant_id=tenant_id))

    async def add_holiday(self, command: AddHolidayCommand):
        h = Holiday(tenant_id=command.tenant_id, holiday_date=command.holiday_date, description=command.description)
        self._holidays_store.append(h)
        return h

    async def list_holidays(self, tenant_id: str):
        return [h for h in self._holidays_store if h.tenant_id == tenant_id]
