import uuid
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from src.core.config import settings

class CorrelationAndTenantMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 1. Ensure W3C Request ID
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        correlation_id = request.headers.get("X-Correlation-ID", request_id)
        tenant_id = request.headers.get("X-Tenant-ID", settings.default_tenant_id)

        # Store in request state for downstream handlers
        request.state.request_id = request_id
        request.state.correlation_id = correlation_id
        request.state.tenant_id = tenant_id

        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Correlation-ID"] = correlation_id
        return response
