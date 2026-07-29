from fastapi import APIRouter, Request, Response, Query, status
from src.core.di import container

router = APIRouter(prefix="/reports", tags=["Reporting & Analytics Engine"])

@router.get("/dashboard")
async def get_dashboard_kpis(request: Request):
    tenant_id = request.state.tenant_id
    kpis = await container.get_reporting_analytics_handler.get_dashboard_kpis(tenant_id)
    return {"data": kpis}

@router.get("/queue")
async def get_queue_performance_report(request: Request):
    tenant_id = request.state.tenant_id
    data = await container.get_reporting_analytics_handler.get_queue_performance_report(tenant_id)
    return {"data": data}

@router.get("/officers")
async def get_officer_productivity_report(request: Request):
    tenant_id = request.state.tenant_id
    data = await container.get_reporting_analytics_handler.get_officer_productivity_report(tenant_id)
    return {"data": data}

@router.get("/export")
async def export_report_csv(
    request: Request,
    report_type: str = Query(default="appointments", description="Loại báo cáo xuất file (appointments, queue, officers)")
):
    tenant_id = request.state.tenant_id
    csv_content = await container.get_reporting_analytics_handler.export_report_csv(tenant_id, report_type)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=bao_cao_{report_type}_{tenant_id}.csv"}
    )
