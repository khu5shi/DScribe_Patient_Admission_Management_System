from pydantic import BaseModel


class WardOut(BaseModel):
    """Ward lookup item."""

    id: str
    name: str


class DepartmentOut(BaseModel):
    """Department lookup item."""

    id: str
    name: str


class DoctorOut(BaseModel):
    """Doctor lookup item."""

    id: str
    name: str
    department_id: str
