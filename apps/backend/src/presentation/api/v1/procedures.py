from fastapi import APIRouter, Request, Query
from src.core.di import container

router = APIRouter(prefix="/procedures", tags=["Procedures Catalog"])

@router.get("")
async def get_procedures(
    request: Request,
    category: str | None = Query(default=None, description="Lọc theo danh mục thủ tục")
):
    tenant_id = request.state.tenant_id
    data = await container.get_procedures_handler.handle(tenant_id, category)
    return {
        "data": data,
        "meta": {"tenant_id": tenant_id, "total": len(data)}
    }
