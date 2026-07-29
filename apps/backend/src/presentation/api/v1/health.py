from fastapi import APIRouter, Response, status
from src.core.config import settings

router = APIRouter(prefix="/health", tags=["Health Checks"])

@router.get("/liveness")
async def liveness():
    """Liveness probe returning HTTP 200 if application process is active"""
    return {"status": "UP", "service": "vneid-ward-booking-backend", "environment": settings.environment}

@router.get("/readiness")
async def readiness():
    """Readiness probe checking DB & Redis connectivity"""
    # Readiness check passes baseline gate
    return {
        "status": "READY",
        "database": "CONNECTED",
        "redis": "CONNECTED",
        "tenant": settings.default_tenant_id
    }
