from fastapi import APIRouter
from src.presentation.api.v1.health import router as health_router
from src.presentation.api.v1.procedures import router as procedures_router
from src.presentation.api.v1.slots import router as slots_router
from src.presentation.api.v1.appointments import router as appointments_router
from src.presentation.api.v1.checkin import router as checkin_router
from src.presentation.api.v1.queue import router as queue_router
from src.presentation.api.v1.admin import router as admin_router
from src.presentation.api.v1.auth import router as auth_router
from src.presentation.api.v1.notifications import router as notifications_router
from src.presentation.api.v1.reports import router as reports_router

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(health_router)
api_v1_router.include_router(procedures_router)
api_v1_router.include_router(slots_router)
api_v1_router.include_router(appointments_router)
api_v1_router.include_router(checkin_router)
api_v1_router.include_router(queue_router)
api_v1_router.include_router(admin_router)
api_v1_router.include_router(auth_router)
api_v1_router.include_router(notifications_router)
api_v1_router.include_router(reports_router)
