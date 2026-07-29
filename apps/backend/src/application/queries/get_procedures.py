from dataclasses import dataclass
from typing import List

@dataclass(frozen=True)
class ProcedureDTO:
    id: str
    code: str
    name: str
    category: str
    description: str
    processing_days: int
    fee: float
    required_docs: List[str]

class GetProceduresQueryHandler:
    async def handle(self, tenant_id: str, category: str | None = None) -> List[ProcedureDTO]:
        # Domain Master Procedures for Ward Administration
        procedures = [
            ProcedureDTO(
                id="proc-01",
                code="TP-01",
                name="Đăng ký kết hôn lần đầu",
                category="Tư pháp - Hộ tịch",
                description="Giải quyết đăng ký kết hôn cho công dân cư trú trên địa bàn phường",
                processing_days=1,
                fee=0.0,
                required_docs=["Tờ khai đăng ký kết hôn", "Giấy xác nhận tình trạng hôn nhân", "CCCD / VNeID Mức 2"]
            ),
            ProcedureDTO(
                id="proc-02",
                code="TP-02",
                name="Đăng ký khai sinh & Cấp mã số định danh",
                category="Tư pháp - Hộ tịch",
                description="Đăng ký khai sinh cho trẻ sơ sinh và cấp số định danh cá nhân liên thông",
                processing_days=1,
                fee=0.0,
                required_docs=["Giấy chứng sinh do cơ sở y tế cấp", "Tờ khai đăng ký khai sinh", "CCCD/VNeID của cha mẹ"]
            ),
            ProcedureDTO(
                id="proc-03",
                code="CT-01",
                name="Chứng thực bản sao từ bản chính (Sao y)",
                category="Chứng thực & Sao y",
                description="Chứng thực bản sao các loại bằng cấp, giấy tờ cá nhân",
                processing_days=0,
                fee=5000.0,
                required_docs=["Bản chính giấy tờ cần sao y", "Bản photo cần chứng thực"]
            ),
            ProcedureDTO(
                id="proc-05",
                code="DD-01",
                name="Đăng ký biến động đất đai / Cập nhật biến động",
                category="Đất đai - Địa chính",
                description="Tiếp nhận hồ sơ chuyển nhượng, tặng cho Quyền sử dụng đất",
                processing_days=10,
                fee=50000.0,
                required_docs=["Giấy chứng nhận QSDĐ (Sổ hồng)", "Hợp đồng chuyển nhượng", "VNeID các bên"]
            )
        ]
        if category and category != "Tất cả":
            return [p for p in procedures if p.category == category]
        return procedures
