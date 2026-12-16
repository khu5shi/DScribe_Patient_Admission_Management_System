from fastapi import APIRouter

from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.lookups import router as lookups_router
from app.api.v1.patients import router as patients_router

api_v1_router = APIRouter(prefix="/api/v1")


@api_v1_router.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}


api_v1_router.include_router(dashboard_router)
api_v1_router.include_router(lookups_router)
api_v1_router.include_router(patients_router)
