from fastapi import APIRouter

from app.dependencies.database import DbDep
from app.schemas.dashboard import DashboardStatsOut
from app.services.dashboard_service import get_dashboard_stats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStatsOut)
def read_dashboard_stats(db: DbDep) -> DashboardStatsOut:
    """Return live dashboard counts and real trend data."""
    return get_dashboard_stats(db)
