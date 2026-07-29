from datetime import datetime, timezone
from typing import List, Any
from src.domain.exceptions.base import DomainRuleViolationException

class AdministrativeProcedure:
    """
    Administrative Procedure Aggregate Root.
    Encapsulates procedure definition, fee, processing days, and active status.
    """
    def __init__(
        self,
        procedure_id: str,
        tenant_id: str,
        code: str,
        name: str,
        category: str,
        description: str,
        processing_days: int,
        fee: float,
        required_docs: List[str],
        status: str = "ACTIVE",
        version: int = 1
    ):
        self._procedure_id = procedure_id
        self._tenant_id = tenant_id
        self._code = code
        self._name = name
        self._category = category
        self._description = description
        self._processing_days = processing_days
        self._fee = fee
        self._required_docs = required_docs
        self._status = status
        self._version = version
        self._domain_events: List[Any] = []
        self._validate_invariants()

    def _validate_invariants(self) -> None:
        if not self._code:
            raise DomainRuleViolationException("Mã thủ tục không được để trống", "VAL_PROC_01")
        if not self._name:
            raise DomainRuleViolationException("Tên thủ tục không được để trống", "VAL_PROC_02")
        if self._fee < 0:
            raise DomainRuleViolationException("Lệ phí thủ tục không được là số âm", "VAL_PROC_03")

    @classmethod
    def create(
        cls,
        procedure_id: str,
        tenant_id: str,
        code: str,
        name: str,
        category: str,
        description: str,
        processing_days: int,
        fee: float,
        required_docs: List[str]
    ) -> "AdministrativeProcedure":
        return cls(
            procedure_id=procedure_id,
            tenant_id=tenant_id,
            code=code,
            name=name,
            category=category,
            description=description,
            processing_days=processing_days,
            fee=fee,
            required_docs=required_docs,
            status="ACTIVE",
            version=1
        )

    def update(
        self,
        name: str,
        category: str,
        description: str,
        processing_days: int,
        fee: float,
        required_docs: List[str]
    ) -> None:
        self._name = name
        self._category = category
        self._description = description
        self._processing_days = processing_days
        self._fee = fee
        self._required_docs = required_docs
        self._version += 1
        self._validate_invariants()

    def deactivate(self) -> None:
        self._status = "INACTIVE"
        self._version += 1

    def activate(self) -> None:
        self._status = "ACTIVE"
        self._version += 1

    @property
    def id(self) -> str:
        return self._procedure_id

    @property
    def tenant_id(self) -> str:
        return self._tenant_id

    @property
    def code(self) -> str:
        return self._code

    @property
    def name(self) -> str:
        return self._name

    @property
    def category(self) -> str:
        return self._category

    @property
    def description(self) -> str:
        return self._description

    @property
    def processing_days(self) -> int:
        return self._processing_days

    @property
    def fee(self) -> float:
        return self._fee

    @property
    def required_docs(self) -> List[str]:
        return self._required_docs

    @property
    def status(self) -> str:
        return self._status

    @property
    def version(self) -> int:
        return self._version
