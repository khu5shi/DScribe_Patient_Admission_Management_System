from typing import Annotated

from fastapi import APIRouter, Query

from app.dependencies.database import DbDep
from app.schemas.lookup import DepartmentOut, DoctorOut, WardOut
from app.services.lookup_service import list_departments, list_doctors, list_wards

router = APIRouter(tags=["Lookups"])


@router.get("/wards", response_model=list[WardOut])
def get_wards(db: DbDep) -> list[WardOut]:
    """List all wards."""
    return list_wards(db)


@router.get("/departments", response_model=list[DepartmentOut])
def get_departments(db: DbDep) -> list[DepartmentOut]:
    """List all departments."""
    return list_departments(db)


@router.get("/doctors", response_model=list[DoctorOut])
def get_doctors(
    db: DbDep,
    department_id: Annotated[str | None, Query()] = None,
) -> list[DoctorOut]:
    """List doctors, optionally filtered by department_id."""
    return list_doctors(db, department_id=department_id)
