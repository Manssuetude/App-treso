"""Point d'entrée de l'API trésorerie."""

from fastapi import FastAPI

from app.api.v1 import health
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="API Trésorerie Manssuétude",
    version="0.1.0",
    docs_url="/docs" if settings.environment != "production" else None,
    redoc_url=None,
)

app.include_router(health.router, prefix="/api/v1")
