import math
import re
from datetime import UTC, datetime

from bson import ObjectId
from fastapi import status
from pymongo import DESCENDING, ReturnDocument
from pymongo.database import Database

from app.core.exceptions import AppError
from app.core.object_id import parse_object_id
from app.schemas.patient import (
    PatientCreate,
    PatientListOut,
    PatientOut,
    PatientUpdate,
    StatusType,
)


def _load_lookup_maps(
    db: Database,
) -> tuple[dict[ObjectId, str], dict[ObjectId, str], dict[ObjectId, str]]:
    """Load ward, department, and doctor name maps once to avoid per-row queries."""
    ward_map = {doc["_id"]: doc["name"] for doc in db["wards"].find({}, {"name": 1})}
    dept_map = {doc["_id"]: doc["name"] for doc in db["departments"].find({}, {"name": 1})}
    doctor_map = {doc["_id"]: doc["name"] for doc in db["doctors"].find({}, {"name": 1})}
    return ward_map, dept_map, doctor_map


def serialize_patient(
    doc: dict,
    ward_map: dict[ObjectId, str],
    dept_map: dict[ObjectId, str],
    doctor_map: dict[ObjectId, str],
) -> PatientOut:
    """Convert a MongoDB patient document into a PatientOut response model."""
    return PatientOut(
        id=str(doc["_id"]),
        name=doc["name"],
        age=doc["age"],
        gender=doc["gender"],
        ward_id=str(doc["ward_id"]),
        ward_name=ward_map.get(doc["ward_id"], "Unknown"),
        department_id=str(doc["department_id"]),
        department_name=dept_map.get(doc["department_id"], "Unknown"),
        doctor_id=str(doc["doctor_id"]),
        doctor_name=doctor_map.get(doc["doctor_id"], "Unknown"),
        admission_date=doc["admission_date"],
        status=doc["status"],
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


def validate_patient_references(
    db: Database,
    ward_id: str,
    department_id: str,
    doctor_id: str,
) -> tuple[ObjectId, ObjectId, ObjectId]:
    """Validate ObjectIds, existence of referenced entities, and doctor-department link."""
    ward_oid = parse_object_id(ward_id, "ward_id")
    dept_oid = parse_object_id(department_id, "department_id")
    doctor_oid = parse_object_id(doctor_id, "doctor_id")

    if not db["wards"].find_one({"_id": ward_oid}, {"_id": 1}):
        raise AppError(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="INVALID_REFERENCE",
            message="Selected ward does not exist",
            fields={"ward_id": "Selected ward does not exist"},
        )

    if not db["departments"].find_one({"_id": dept_oid}, {"_id": 1}):
        raise AppError(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="INVALID_REFERENCE",
            message="Selected department does not exist",
            fields={"department_id": "Selected department does not exist"},
        )

    doctor = db["doctors"].find_one({"_id": doctor_oid}, {"_id": 1, "department_id": 1})
    if not doctor:
        raise AppError(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="INVALID_REFERENCE",
            message="Selected doctor does not exist",
            fields={"doctor_id": "Selected doctor does not exist"},
        )

    if doctor["department_id"] != dept_oid:
        raise AppError(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="DOCTOR_DEPARTMENT_MISMATCH",
            message="Selected doctor does not belong to the selected department",
            fields={"doctor_id": "Doctor does not belong to the selected department"},
        )

    return ward_oid, dept_oid, doctor_oid


def create_patient(db: Database, payload: PatientCreate) -> PatientOut:
    """Create a new patient with status always initialized to Admitted."""
    ward_oid, dept_oid, doctor_oid = validate_patient_references(
        db, payload.ward_id, payload.department_id, payload.doctor_id
    )
    now_utc = datetime.now(UTC)
    doc = {
        "name": payload.name,
        "age": payload.age,
        "gender": payload.gender,
        "ward_id": ward_oid,
        "department_id": dept_oid,
        "doctor_id": doctor_oid,
        "admission_date": payload.admission_date,
        "status": "Admitted",
        "created_at": now_utc,
        "updated_at": now_utc,
    }
    result = db["patients"].insert_one(doc)
    doc["_id"] = result.inserted_id
    ward_map, dept_map, doctor_map = _load_lookup_maps(db)
    return serialize_patient(doc, ward_map, dept_map, doctor_map)


def list_patients(
    db: Database,
    search: str | None = None,
    ward_id: str | None = None,
    department_id: str | None = None,
    doctor_id: str | None = None,
    patient_status: StatusType | None = None,
    admission_date: str | None = None,
    page: int = 1,
    limit: int = 10,
) -> PatientListOut:
    """Return paginated patients matching optional search and filter criteria."""
    query: dict = {}
    if search and search.strip():
        query["name"] = {"$regex": re.escape(search.strip()), "$options": "i"}
    if ward_id:
        query["ward_id"] = parse_object_id(ward_id, "ward_id")
    if department_id:
        query["department_id"] = parse_object_id(department_id, "department_id")
    if doctor_id:
        query["doctor_id"] = parse_object_id(doctor_id, "doctor_id")
    if patient_status:
        query["status"] = patient_status
    if admission_date:
        query["admission_date"] = admission_date

    total = db["patients"].count_documents(query)
    total_pages = math.ceil(total / limit) if total > 0 else 0
    skip = (page - 1) * limit

    cursor = (
        db["patients"]
        .find(query)
        .sort([("created_at", DESCENDING), ("_id", DESCENDING)])
        .skip(skip)
        .limit(limit)
    )
    docs = list(cursor)
    ward_map, dept_map, doctor_map = _load_lookup_maps(db)
    items = [serialize_patient(doc, ward_map, dept_map, doctor_map) for doc in docs]

    return PatientListOut(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


def get_patient(db: Database, patient_id: str) -> PatientOut:
    """Fetch a single patient by ID or raise 404."""
    oid = parse_object_id(patient_id, "patient_id")
    doc = db["patients"].find_one({"_id": oid})
    if not doc:
        raise AppError(
            status_code=status.HTTP_404_NOT_FOUND,
            code="PATIENT_NOT_FOUND",
            message="Patient not found",
        )
    ward_map, dept_map, doctor_map = _load_lookup_maps(db)
    return serialize_patient(doc, ward_map, dept_map, doctor_map)


def update_patient(db: Database, patient_id: str, payload: PatientUpdate) -> PatientOut:
    """Update mutable patient fields without altering admission status."""
    oid = parse_object_id(patient_id, "patient_id")
    if not db["patients"].find_one({"_id": oid}, {"_id": 1}):
        raise AppError(
            status_code=status.HTTP_404_NOT_FOUND,
            code="PATIENT_NOT_FOUND",
            message="Patient not found",
        )

    ward_oid, dept_oid, doctor_oid = validate_patient_references(
        db, payload.ward_id, payload.department_id, payload.doctor_id
    )
    updated = db["patients"].find_one_and_update(
        {"_id": oid},
        {
            "$set": {
                "name": payload.name,
                "age": payload.age,
                "gender": payload.gender,
                "ward_id": ward_oid,
                "department_id": dept_oid,
                "doctor_id": doctor_oid,
                "admission_date": payload.admission_date,
                "updated_at": datetime.now(UTC),
            }
        },
        return_document=ReturnDocument.AFTER,
    )
    ward_map, dept_map, doctor_map = _load_lookup_maps(db)
    return serialize_patient(updated, ward_map, dept_map, doctor_map)


def delete_patient(db: Database, patient_id: str) -> None:
    """Permanently delete a patient or raise 404 if not found."""
    oid = parse_object_id(patient_id, "patient_id")
    result = db["patients"].delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise AppError(
            status_code=status.HTTP_404_NOT_FOUND,
            code="PATIENT_NOT_FOUND",
            message="Patient not found",
        )


def discharge_patient(db: Database, patient_id: str) -> PatientOut:
    """Atomically transition an Admitted patient to Discharged."""
    oid = parse_object_id(patient_id, "patient_id")
    updated = db["patients"].find_one_and_update(
        {"_id": oid, "status": "Admitted"},
        {
            "$set": {
                "status": "Discharged",
                "updated_at": datetime.now(UTC),
            }
        },
        return_document=ReturnDocument.AFTER,
    )
    if updated is None:
        if not db["patients"].find_one({"_id": oid}, {"_id": 1}):
            raise AppError(
                status_code=status.HTTP_404_NOT_FOUND,
                code="PATIENT_NOT_FOUND",
                message="Patient not found",
            )
        raise AppError(
            status_code=status.HTTP_409_CONFLICT,
            code="ALREADY_DISCHARGED",
            message="Patient is already discharged",
        )

    ward_map, dept_map, doctor_map = _load_lookup_maps(db)
    return serialize_patient(updated, ward_map, dept_map, doctor_map)
