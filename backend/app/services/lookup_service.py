from pymongo import ASCENDING
from pymongo.database import Database

from app.core.object_id import parse_object_id
from app.schemas.lookup import DepartmentOut, DoctorOut, WardOut


def list_wards(db: Database) -> list[WardOut]:
    """Return all wards sorted by name."""
    cursor = db["wards"].find({}, {"name": 1}).sort("name", ASCENDING)
    return [WardOut(id=str(doc["_id"]), name=doc["name"]) for doc in cursor]


def list_departments(db: Database) -> list[DepartmentOut]:
    """Return all departments sorted by name."""
    cursor = db["departments"].find({}, {"name": 1}).sort("name", ASCENDING)
    return [DepartmentOut(id=str(doc["_id"]), name=doc["name"]) for doc in cursor]


def list_doctors(db: Database, department_id: str | None = None) -> list[DoctorOut]:
    """Return doctors sorted by name, optionally filtered by department_id."""
    query: dict = {}
    if department_id is not None and department_id != "":
        query["department_id"] = parse_object_id(department_id, "department_id")

    cursor = db["doctors"].find(query, {"name": 1, "department_id": 1}).sort("name", ASCENDING)
    return [
        DoctorOut(
            id=str(doc["_id"]),
            name=doc["name"],
            department_id=str(doc["department_id"]),
        )
        for doc in cursor
    ]
