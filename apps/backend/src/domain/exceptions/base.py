class DomainException(Exception):
    """Base Domain Exception"""
    def __init__(self, message: str, code: str = "DOMAIN_ERROR"):
        super().__init__(message)
        self.message = message
        self.code = code

class DomainRuleViolationException(DomainException):
    """Raised when a business rule invariant is violated"""
    pass
