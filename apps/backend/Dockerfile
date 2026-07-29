# Multi-stage Non-root Production Dockerfile
FROM python:3.13-slim as builder

WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

COPY pyproject.toml .
RUN uv sync --frozen --no-dev

FROM python:3.13-slim as runner

WORKDIR /app
RUN groupadd -g 10001 appuser && useradd -u 10001 -g appuser appuser

COPY --from=builder /app/.venv /app/.venv
COPY src /app/src

ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONUNBUFFERED=1

USER appuser
EXPOSE 8000

HEALTHCHECK --interval=10s --timeout=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/v1/health/liveness')"

CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
