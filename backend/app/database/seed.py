import sys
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

# (name, age, gender, ward, department, doctor, days_ago, status)
SAMPLE_PATIENT_SPECS: list[tuple[str, int, str, str, str, str, int, str]] = [
    ("Aarav Patel", 42, "Male", "ICU", "Cardiology", "Dr. Sharma", 6, "Admitted"),
    ("Priya Nair", 29, "Female", "General Ward", "Neurology", "Dr. Verma", 6, "Admitted"),
    ("Vikram Singh", 55, "Male", "Private Ward", "Orthopedics", "Dr. Rao", 6, "Discharged"),
    ("Meera Iyer", 34, "Female", "General Ward", "Dermatology", "Dr. Mehta", 5, "Discharged"),
    ("Rohan Kulkarni", 48, "Male", "ICU", "Cardiology", "Dr. Sharma", 5, "Admitted"),
    ("Ananya Chatterjee", 26, "Female", "Private Ward", "Dermatology", "Dr. Mehta", 5, "Admitted"),
    ("Kabir Malhotra", 61, "Male", "ICU", "Neurology", "Dr. Verma", 4, "Discharged"),
    ("Sneha Gupta", 30, "Female", "Private Ward", "Dermatology", "Dr. Mehta", 4, "Admitted"),
    ("Arjun Reddy", 38, "Male", "General Ward", "Orthopedics", "Dr. Rao", 4, "Admitted"),
    ("Divya Menon", 45, "Female", "ICU", "Cardiology", "Dr. Sharma", 3, "Admitted"),
    ("Siddharth Joshi", 52, "Male", "Private Ward", "Neurology", "Dr. Verma", 3, "Discharged"),
    ("Neha Kapoor", 24, "Female", "General Ward", "Dermatology", "Dr. Mehta", 3, "Admitted"),
    ("Amit Kumar", 42, "Male", "General Ward", "Orthopedics", "Dr. Rao", 2, "Discharged"),
    ("Pooja Deshmukh", 33, "Female", "Private Ward", "Cardiology", "Dr. Sharma", 2, "Admitted"),
    ("Karan Bhatia", 67, "Male", "ICU", "Cardiology", "Dr. Sharma", 2, "Admitted"),
    ("Riya Sen", 28, "Female", "General Ward", "Neurology", "Dr. Verma", 2, "Discharged"),
    ("Manish Tiwari", 39, "Male", "General Ward", "Orthopedics", "Dr. Rao", 1, "Admitted"),
    ("Kavita Krishnan", 51, "Female", "Private Ward", "Neurology", "Dr. Verma", 1, "Admitted"),
    ("Nikhil Bansal", 31, "Male", "General Ward", "Dermatology", "Dr. Mehta", 1, "Discharged"),
    ("Tara Agarwal", 22, "Other", "Private Ward", "Dermatology", "Dr. Mehta", 1, "Admitted"),
    ("Rahul Sharma", 35, "Male", "General Ward", "Cardiology", "Dr. Sharma", 0, "Admitted"),
    ("Ishita Bose", 27, "Female", "ICU", "Neurology", "Dr. Verma", 0, "Admitted"),
    ("Devansh Mishra", 44, "Male", "Private Ward", "Orthopedics", "Dr. Rao", 0, "Admitted"),
    ("Shreya Hegde", 36, "Female", "General Ward", "Cardiology", "Dr. Sharma", 0, "Discharged"),
    ("Varun Khanna", 59, "Male", "ICU", "Orthopedics", "Dr. Rao", 0, "Admitted"),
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
        total_specs = len(SAMPLE_PATIENT_SPECS)
        sample_patients = [
            {
                "name": name,
                "age": age,
                "gender": gender,
                "ward_id": ward_ids[ward_name],
                "department_id": department_ids[dept_name],
                "doctor_id": doctor_ids[doctor_name],
                "admission_date": (today - timedelta(days=days_ago)).isoformat(),
                "status": patient_status,
                "created_at": now_utc - timedelta(minutes=(total_specs - idx) * 15),
                "updated_at": now_utc - timedelta(minutes=(total_specs - idx) * 10),
            }
            for idx, (
                name,
                age,
                gender,
                ward_name,
                dept_name,
                doctor_name,
                days_ago,
                patient_status,
            ) in enumerate(SAMPLE_PATIENT_SPECS)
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
    if "--reset" in sys.argv:
        deleted = db["patients"].delete_many({}).deleted_count
        logger.info("Cleared %s existing patients before re-seeding", deleted)
    summary = seed_database(db)
    logger.info("Seed complete: %s", summary)


if __name__ == "__main__":
    main()
