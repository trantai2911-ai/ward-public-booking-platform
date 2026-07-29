from datetime import datetime, timezone
from typing import List, Set
from src.domain.exceptions.base import DomainRuleViolationException

class Role:
    def __init__(self, role_code: str, role_name: str, permissions: Set[str]):
        self.role_code = role_code
        self.role_name = role_name
        self.permissions = permissions

class User:
    """
    User Aggregate Root.
    Encapsulates identity, assigned roles, permissions evaluation, and active status.
    """
    def __init__(
        self,
        user_id: str,
        tenant_id: str,
        username: str,
        full_name: str,
        email: str,
        roles: List[Role],
        status: str = "ACTIVE",
        version: int = 1
    ):
        self._user_id = user_id
        self._tenant_id = tenant_id
        self._username = username
        self._full_name = full_name
        self._email = email
        self._roles = roles
        self._status = status
        self._version = version
        self._validate_invariants()

    def _validate_invariants(self) -> None:
        if not self._username:
            raise DomainRuleViolationException("Username không được để trống", "VAL_USER_01")
        if not self._tenant_id:
            raise DomainRuleViolationException("Tenant ID không được để trống", "VAL_USER_02")

    def has_permission(self, permission_code: str) -> bool:
        if self._status != "ACTIVE":
            return False
        for role in self._roles:
            if "*" in role.permissions or permission_code in role.permissions:
                return True
        return False

    @property
    def id(self) -> str:
        return self._user_id

    @property
    def tenant_id(self) -> str:
        return self._tenant_id

    @property
    def username(self) -> str:
        return self._username

    @property
    def full_name(self) -> str:
        return self._full_name

    @property
    def email(self) -> str:
        return self._email

    @property
    def roles(self) -> List[Role]:
        return self._roles

    @property
    def status(self) -> str:
        return self._status
