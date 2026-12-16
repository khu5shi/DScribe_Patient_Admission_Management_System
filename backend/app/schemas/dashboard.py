from pydantic import BaseModel


class PatientTrendPoint(BaseModel):
    """Daily admission/discharge counts for a given date."""

    date: str
    admitted: int
    discharged: int


class DashboardStatsOut(BaseModel):
    """Summary counts and real patient trend series for the dashboard."""

    total_patients: int
    admitted_patients: int
    discharged_patients: int
    todays_admissions: int
    trend: list[PatientTrendPoint]
