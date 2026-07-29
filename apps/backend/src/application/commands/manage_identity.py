import uuid
import base64
import json
from datetime import datetime, timezone
from dataclasses import dataclass
from typing import List, Set
from src.domain.aggregates.user import User, Role
from src.domain.exceptions.base import DomainRuleViolationException
from src.application.common.unit_of_work import IUnitOfWork

# Define Standard System Roles & Permission Matrix
PERMISSIONS_MAP = {
    "Citizen": {"appointment.create", "appointment.read", "appointment.cancel"},
    "Reception Officer": {"appointment.read", "checkin.perform", "queue.read"},
    "Counter Officer": {"appointment.read", "queue.read", "queue.call", "queue.start", "queue.complete", "queue.no_show"},
    "Department Manager": {"appointment.read", "queue.read", "report.view", "procedure.read"},
    "Ward Administrator": {"*"},
    "System Administrator": {"*"}
}

@dataclass(frozen=True)
class AuthenticateUserCommand:
    username: str
    password: str
    tenant_id: str

@dataclass(frozen=True)
class CreateUserCommand:
    tenant_id: str
    username: str
    full_name: str
    email: str
    role_codes: List[str]

class ManageIdentityCommandHandler:
    def __init__(self, uow: IUnitOfWork):
        self._uow = uow
        self._users_store: dict[str, User] = {}
        self._roles_store: dict[str, Role] = {}
        self._init_seed_data()

    def _init_seed_data(self):
        # Seed Roles
        for role_name, perms in PERMISSIONS_MAP.items():
            code = role_name.upper().replace(" ", "_")
            r = Role(role_code=code, role_name=role_name, permissions=perms)
            self._roles_store[code] = r

        # Seed Ward Admin User
        admin_role = self._roles_store["WARD_ADMINISTRATOR"]
        u1 = User(
            user_id="usr-admin-01",
            tenant_id="VN-HCI-P01",
            username="admin_ward1",
            full_name="Quản trị viên UBND Phường Bến Nghé",
            email="admin.bennghe@tphcm.gov.vn",
            roles=[admin_role]
        )
        self._users_store[u1.id] = u1

        # Seed Officer User
        officer_role = self._roles_store["COUNTER_OFFICER"]
        reception_role = self._roles_store["RECEPTION_OFFICER"]
        u2 = User(
            user_id="usr-officer-01",
            tenant_id="VN-HCI-P01",
            username="officer_counter1",
            full_name="Cán bộ Tiếp nhận Nguyễn Văn B",
            email="officer.b@tphcm.gov.vn",
            roles=[officer_role, reception_role]
        )
        self._users_store[u2.id] = u2

    async def authenticate(self, command: AuthenticateUserCommand):
        # Mock Authentication Check
        user = next((u for u in self._users_store.values() if u.username == command.username and u.tenant_id == command.tenant_id), None)
        if not user:
            raise DomainRuleViolationException("Tên đăng nhập hoặc mật khẩu không chính xác", "AUTH_001")

        # Generate JWT Mock Access Token
        payload = {
            "sub": user.id,
            "username": user.username,
            "tenant_id": user.tenant_id,
            "roles": [r.role_code for r in user.roles],
            "permissions": list(set().union(*[r.permissions for r in user.roles])),
            "exp": int(datetime.now(timezone.utc).timestamp()) + 3600
        }
        token_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
        access_token = f"eyJhbGciOiJSUzI1NiJ9.{token_b64}.mock_sig"

        return {
            "access_token": access_token,
            "token_type": "Bearer",
            "expires_in": 3600,
            "user": {
                "id": user.id,
                "username": user.username,
                "full_name": user.full_name,
                "tenant_id": user.tenant_id,
                "roles": [r.role_name for r in user.roles]
            }
        }

    async def create_user(self, command: CreateUserCommand):
        user_id = f"usr-{len(self._users_store) + 1:02d}"
        assigned_roles = [self._roles_store[rc] for rc in command.role_codes if rc in self._roles_store]
        user = User(
            user_id=user_id,
            tenant_id=command.tenant_id,
            username=command.username,
            full_name=command.full_name,
            email=command.email,
            roles=assigned_roles
        )
        self._users_store[user.id] = user
        return {
            "id": user.id,
            "username": user.username,
            "full_name": user.full_name,
            "status": user.status
        }

    async def list_users(self, tenant_id: str):
        return [
            {
                "id": u.id,
                "username": u.username,
                "full_name": u.full_name,
                "email": u.email,
                "roles": [r.role_name for r in u.roles],
                "status": u.status
            }
            for u in self._users_store.values()
            if u.tenant_id == tenant_id
        ]

    async def list_roles(self):
        return [
            {
                "role_code": r.role_code,
                "role_name": r.role_name,
                "permissions": list(r.permissions)
            }
            for r in self._roles_store.values()
        ]
