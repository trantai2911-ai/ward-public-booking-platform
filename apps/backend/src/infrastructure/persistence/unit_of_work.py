from src.application.common.unit_of_work import IUnitOfWork

class InMemoryUnitOfWork(IUnitOfWork):
    """
    In-Memory Unit of Work for Transaction Boundary Control.
    """
    def __init__(self):
        self.committed = False

    async def __aenter__(self) -> "InMemoryUnitOfWork":
        self.committed = False
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb) -> None:
        if exc_type is not None:
            await self.rollback()

    async def commit(self) -> None:
        self.committed = True

    async def rollback(self) -> None:
        self.committed = False
