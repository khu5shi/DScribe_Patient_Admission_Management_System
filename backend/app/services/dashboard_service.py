from pymongo import ASCENDING
from pymongo.database import Database

from app.core.dates import today_ist
from app.schemas.dashboard import DashboardStatsOut, PatientTrendPoint


def get_dashboard_stats(db: Database) -> DashboardStatsOut:
    """Compute live patient counts and real date-grouped trend data."""
    patients = db["patients"]
    today_str = today_ist().isoformat()

    total_patients = patients.count_documents({})
    admitted_patients = patients.count_documents({"status": "Admitted"})
    discharged_patients = patients.count_documents({"status": "Discharged"})
    todays_admissions = patients.count_documents({"admission_date": today_str})

    pipeline = [
        {
            "$group": {
                "_id": "$admission_date",
                "admitted": {"$sum": {"$cond": [{"$eq": ["$status", "Admitted"]}, 1, 0]}},
                "discharged": {"$sum": {"$cond": [{"$eq": ["$status", "Discharged"]}, 1, 0]}},
            }
        },
        {"$sort": {"_id": ASCENDING}},
    ]
    trend = [
        PatientTrendPoint(
            date=row["_id"],
            admitted=row["admitted"],
            discharged=row["discharged"],
        )
        for row in patients.aggregate(pipeline)
    ]

    return DashboardStatsOut(
        total_patients=total_patients,
        admitted_patients=admitted_patients,
        discharged_patients=discharged_patients,
        todays_admissions=todays_admissions,
        trend=trend,
    )
