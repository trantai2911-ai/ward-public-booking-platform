from pydantic import BaseModel, Field
from typing import List
from fastapi import APIRouter, Request, HTTPException, status
from src.core.di import container
from src.application.commands.manage_identity import AuthenticateUserCommand, CreateUserCommand
from src.domain.exceptions.base import DomainRuleViolationException

router = APIRouter(tags=["Identity & Access Management"])

class LoginRequest(BaseModel):
    username: str = Field(..., example="admin_ward1")
    password: str = Field(..., example="admin_password_2026")

class CreateUserRequest(BaseModel):
    username: str = Field(..., example="officer_counter2")
    full_name: str = Field(..., example="Cán bộ Tiếp nhận Trần Văn C")
    email: str = Field(..., example="officer.c@tphcm.gov.vn")
    role_codes: List[str] = Field(..., example=["COUNTER_OFFICER"])

@router.post("/auth/login", status_code=status.HTTP_200_OK)
async def login(request: Request, body: LoginRequest):
    tenant_id = request.state.tenant_id
    cmd = AuthenticateUserCommand(username=body.username, password=body.password, tenant_id=tenant_id)
    try:
        res = await container.manage_identity_handler.authenticate(cmd)
        return {"status": 200, "message": "Đăng nhập thành công", "data": res}
    except DomainRuleViolationException as exc:
        raise HTTPException(status_code=401, detail={"title": "Lỗi Xác Thực Đăng Nhập", "detail": exc.message, "code": exc.code})

@router.get("/users/me")
async def get_current_user_profile(request: Request):
    # Mock current authenticated user session profile
    tenant_id = request.state.tenant_id
    users = await container.manage_identity_handler.list_users(tenant_id)
    if not users:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    return {"data": users[0]}

@router.get("/admin/users")
async def list_admin_users(request: Request):
    tenant_id = request.state.tenant_id
    users = await container.manage_identity_handler.list_users(tenant_id)
    return {"data": users, "meta": {"tenant_id": tenant_id, "total": len(users)}}

@router.post("/admin/users", status_code=status.HTTP_201_CREATED)
async def create_admin_user(request: Request, body: CreateUserRequest):
    tenant_id = request.state.tenant_id
    cmd = CreateUserCommand(
        tenant_id=tenant_id,
        username=body.username,
        full_name=body.full_name,
        email=body.email,
        role_codes=body.role_codes
    )
    res = await container.manage_identity_handler.create_user(cmd)
    return {"status": 201, "message": "Tạo mới tài khoản người dùng thành công", "data": res}

@router.get("/admin/roles")
async def list_admin_roles():
    roles = await container.manage_identity_handler.list_roles()
    return {"data": roles}
