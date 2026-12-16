import re
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.dates import today_ist

NAME_PATTERN = re.compile(r"^[A-Za-z]+( [A-Za-z]+)*$")
GenderType = Literal["Male", "Female", "Other"]
StatusType = Literal["Admitted", "Discharged"]


class PatientBase(BaseModel):
    """Shared patient fields and independent server-side validation rules."""

    model_config = ConfigDict(extra="forbid")

    name: str
    age: int
    gender: GenderType
    ward_id: str = Field(min_length=1)
    department_id: str = Field(min_length=1)
    doctor_id: str = Field(min_length=1)
    admission_date: str

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, value: object) -> str:
        if not isinstance(value, str):
            raise ValueError("Name must be a string")
        trimmed = value.strip()
        if len(trimmed) < 2 or len(trimmed) > 80:
            raise ValueError("Name must be between 2 and 80 characters")
        if not NAME_PATTERN.match(trimmed):
            raise ValueError("Name must contain only English letters with single spaces")
        return trimmed

    @field_validator("age", mode="before")
    @classmethod
    def validate_age(cls, value: object) -> int:
        if isinstance(value, bool) or not isinstance(value, int):
            raise ValueError("Age must be a whole number")
        if value < 0 or value > 120:
            raise ValueError("Age must be between 0 and 120")
        return value

    @field_validator("admission_date", mode="before")
    @classmethod
    def validate_admission_date(cls, value: object) -> str:
        if not isinstance(value, str) or len(value) != 10:
            raise ValueError("Admission date must be in YYYY-MM-DD format")
        try:
            parsed = date.fromisoformat(value)
        except ValueError as exc:
            raise ValueError("Admission date must be a valid calendar date") from exc
        if parsed < date(1900, 1, 1):
            raise ValueError("Admission date cannot be earlier than 1900-01-01")
        if parsed > today_ist():
            raise ValueError("Admission date cannot be in the future")
        return value


class PatientCreate(PatientBase):
    """Payload for admitting a new patient."""


class PatientUpdate(PatientBase):
    """Payload for updating an existing patient."""


class PatientOut(BaseModel):
    """Serialized patient record with resolved lookup names."""

    id: str
    name: str
    age: int
    gender: GenderType
    ward_id: str
    ward_name: str
    department_id: str
    department_name: str
    doctor_id: str
    doctor_name: str
    admission_date: str
    status: StatusType
    created_at: datetime
    updated_at: datetime


class PatientListOut(BaseModel):
    """Paginated list of patients."""

    items: list[PatientOut]
    total: int
    page: int
    limit: int
    total_pages: int
