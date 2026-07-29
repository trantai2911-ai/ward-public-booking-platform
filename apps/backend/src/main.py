import sys
import io

if sys.platform == "win32":
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
    except Exception:
        pass

from contextlib import asynccontextmanager
from fastapi import FastAPI
from src.core.config import settings
from src.core.logging import setup_logging, logger
from src.core.telemetry import setup_telemetry
from src.core.security import CorrelationAndTenantMiddleware
from src.presentation.api.v1.router import api_v1_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Phase
    setup_logging()
    setup_telemetry()
    logger.info("FastAPI Enterprise Backend Application starting up...", environment=settings.environment)
    yield
    # Shutdown Phase
    logger.info("FastAPI Application shutting down gracefully...")

app = FastAPI(
    title="UBND Ward Booking Enterprise Platform API",
    version="1.0.0",
    description="Cổng API Đặt lịch hẹn và Điều phối Hành chính công UBND Phường (VNeID Integrated)",
    lifespan=lifespan
)

# Middlewares
app.add_middleware(CorrelationAndTenantMiddleware)

# Include Routers
app.include_router(api_v1_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host=settings.backend_host, port=settings.backend_port, reload=True)
