import re
from dataclasses import dataclass
from src.domain.exceptions.base import DomainRuleViolationException

@dataclass(frozen=True)
class CitizenCCCD:
    value: str

    def __post_init__(self):
        if not re.match(r"^\d{12}$", self.value):
            raise DomainRuleViolationException(
                message=f"Số CCCD không hợp lệ: {self.value}. Phải đủ 12 chữ số theo quy định.",
                code="VAL_CITIZEN_01"
            )

    def __str__(self) -> str:
        return self.value

    @property
    def masked_value(self) -> str:
        return f"{self.value[:4]}****{self.value[-4:]}"
