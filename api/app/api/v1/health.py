"""Route de santé : utilisée par le tick quotidien et la supervision."""

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["santé"])


class HealthResponse(BaseModel):
    status: str


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")
