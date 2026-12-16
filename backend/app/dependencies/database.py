from typing import Annotated

from fastapi import Depends
from pymongo.database import Database

from app.database.connection import get_db


def get_database() -> Database:
    """FastAPI dependency that yields the active MongoDB database."""
    return get_db()


DbDep = Annotated[Database, Depends(get_database)]
