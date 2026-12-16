from bson import ObjectId
from fastapi import status

from app.core.exceptions import AppError


def parse_object_id(value: str, field_name: str = "id") -> ObjectId:
    """Parse a string into a BSON ObjectId or raise a 400 AppError."""
    if not ObjectId.is_valid(value):
        raise AppError(
            status_code=status.HTTP_400_BAD_REQUEST,
            code="INVALID_OBJECT_ID",
            message=f"Invalid {field_name}",
            fields={field_name: f"Invalid {field_name} format"},
        )
    return ObjectId(value)
