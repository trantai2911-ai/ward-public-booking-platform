# CONTRIBUTING TO WARD PUBLIC ADMIN BOOKING & QUEUE PLATFORM

Thank you for your interest in contributing to our platform!

## Clean Architecture Rules
- All new features must extend existing Bounded Contexts or Platform Services.
- Code in `src/domain` must NEVER import anything from `infrastructure`, `presentation`, `fastapi`, `sqlalchemy`, or `redis`.
- Run `python scripts/validate_architecture.py` before submitting Pull Requests.
