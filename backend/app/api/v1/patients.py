from typing import Annotated

from fastapi import APIRouter, Query, Response, status

from app.dependencies.database import DbDep
from app.schemas.patient import (
    PatientCreate,
    PatientListOut,
    PatientOut,
    PatientUpdate,
    StatusType,
)
from app.services import patient_service

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.post("", response_model=PatientOut, status_code=status.HTTP_201_CREATED)
def create_patient(payload: PatientCreate, db: DbDep) -> PatientOut:
    """Admit a new patient."""
    return patient_service.create_patient(db, payload)


@router.get("", response_model=PatientListOut)
def list_patients(
    db: DbDep,
    search: Annotated[str | None, Query(max_length=80)] = None,
    ward_id: Annotated[str | None, Query()] = None,
    department_id: Annotated[str | None, Query()] = None,
    doctor_id: Annotated[str | None, Query()] = None,
    patient_status: Annotated[StatusType | None, Query(alias="status")] = None,
    admission_date: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    limit: Annotated[int, Query(ge=1, le=100)] = 10,
) -> PatientListOut:
    """List patients with optional search, filters, and pagination."""
    return patient_service.list_patients(
        db,
        search=search,
        ward_id=ward_id,
        department_id=department_id,
        doctor_id=doctor_id,
        patient_status=patient_status,
        admission_date=admission_date,
        page=page,
        limit=limit,
    )


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: str, db: DbDep) -> PatientOut:
    """Get a single patient by ID."""
    return patient_service.get_patient(db, patient_id)


@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: str, payload: PatientUpdate, db: DbDep) -> PatientOut:
    """Update an existing patient's details."""
    return patient_service.update_patient(db, patient_id, payload)


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(patient_id: str, db: DbDep) -> Response:
    """Permanently delete a patient."""
    patient_service.delete_patient(db, patient_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{patient_id}/discharge", response_model=PatientOut)
def discharge_patient(patient_id: str, db: DbDep) -> PatientOut:
    """Discharge an admitted patient."""
    return patient_service.discharge_patient(db, patient_id)
