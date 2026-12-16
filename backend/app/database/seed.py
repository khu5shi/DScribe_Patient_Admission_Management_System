from datetime import UTC, datetime, timedelta

from bson import ObjectId
from pymongo.database import Database

from app.core.dates import today_ist
from app.core.logging import configure_logging, get_logger
from app.database.connection import ensure_indexes, get_db

logger = get_logger("dscribe.seed")

WARDS = ["General Ward", "ICU", "Private Ward"]

DEPARTMENTS_WITH_DOCTORS: list[tuple[str, str]] = [
    ("Cardiology", "Dr. Sharma"),
    ("Neurology", "Dr. Verma"),
    ("Orthopedics", "Dr. Rao"),
    ("Dermatology", "Dr. Mehta"),
]


def _upsert_named_doc(collection, name: str) -> ObjectId:
    """Insert a named lookup document if missing and return its ObjectId."""
    existing = collection.find_one({"name": name}, {"_id": 1})
    if existing:
        return existing["_id"]
    result = collection.insert_one({"name": name})
    return result.inserted_id


def seed_database(db: Database) -> dict[str, int]:
    """Idempotently seed wards, departments, doctors, and initial patients."""
    ensure_indexes(db)

    ward_ids: dict[str, ObjectId] = {name: _upsert_named_doc(db["wards"], name) for name in WARDS}

    department_ids: dict[str, ObjectId] = {}
    doctor_ids: dict[str, ObjectId] = {}

    for dept_name, doctor_name in DEPARTMENTS_WITH_DOCTORS:
        dept_id = _upsert_named_doc(db["departments"], dept_name)
        department_ids[dept_name] = dept_id

        existing_doc = db["doctors"].find_one(
            {"name": doctor_name, "department_id": dept_id},
            {"_id": 1},
        )
        if existing_doc:
            doctor_ids[doctor_name] = existing_doc["_id"]
        else:
            res = db["doctors"].insert_one({"name": doctor_name, "department_id": dept_id})
            doctor_ids[doctor_name] = res.inserted_id

    patients_inserted = 0
    if db["patients"].count_documents({}) == 0:
        today = today_ist()
        now_utc = datetime.now(UTC)
        sample_patients = [
            {
                "name": "Aarav Patel",
                "age": 42,
                "gender": "Male",
                "ward_id": ward_ids["ICU"],
                "department_id": department_ids["Cardiology"],
                "doctor_id": doctor_ids["Dr. Sharma"],
                "admission_date": (today - timedelta(days=2)).isoformat(),
                "status": "Admitted",
                "created_at": now_utc - timedelta(hours=4),
                "updated_at": now_utc - timedelta(hours=4),
            },
            {
                "name": "Priya Nair",
                "age": 29,
                "gender": "Female",
                "ward_id": ward_ids["General Ward"],
                "department_id": department_ids["Neurology"],
                "doctor_id": doctor_ids["Dr. Verma"],
                "admission_date": (today - timedelta(days=1)).isoformat(),
                "status": "Admitted",
                "created_at": now_utc - timedelta(hours=3),
                "updated_at": now_utc - timedelta(hours=3),
            },
            {
                "name": "Vikram Singh",
                "age": 55,
                "gender": "Male",
                "ward_id": ward_ids["Private Ward"],
                "department_id": department_ids["Orthopedics"],
                "doctor_id": doctor_ids["Dr. Rao"],
                "admission_date": today.isoformat(),
                "status": "Admitted",
                "created_at": now_utc - timedelta(hours=2),
                "updated_at": now_utc - timedelta(hours=2),
            },
            {
                "name": "Meera Iyer",
                "age": 34,
                "gender": "Female",
                "ward_id": ward_ids["General Ward"],
                "department_id": department_ids["Dermatology"],
                "doctor_id": doctor_ids["Dr. Mehta"],
                "admission_date": (today - timedelta(days=3)).isoformat(),
                "status": "Discharged",
                "created_at": now_utc - timedelta(hours=1),
                "updated_at": now_utc - timedelta(minutes=30),
            },
        ]
        db["patients"].insert_many(sample_patients)
        patients_inserted = len(sample_patients)

    return {
        "wards": len(ward_ids),
        "departments": len(department_ids),
        "doctors": len(doctor_ids),
        "patients_inserted": patients_inserted,
    }


def main() -> None:
    """CLI entry point for seeding the primary database."""
    configure_logging("INFO")
    db = get_db()
    summary = seed_database(db)
    logger.info("Seed complete: %s", summary)


if __name__ == "__main__":
    main()
