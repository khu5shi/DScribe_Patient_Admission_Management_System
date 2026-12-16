from functools import lru_cache

from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.database import Database

from app.core.config import get_settings


@lru_cache
def get_mongo_client() -> MongoClient:
    """Return a cached singleton MongoClient instance."""
    settings = get_settings()
    return MongoClient(
        settings.mongodb_uri,
        serverSelectionTimeoutMS=5000,
        tz_aware=True,
    )


def get_db() -> Database:
    """Return the primary application MongoDB database."""
    settings = get_settings()
    return get_mongo_client()[settings.mongodb_db_name]


def get_test_db() -> Database:
    """Return the isolated MongoDB database for automated tests."""
    settings = get_settings()
    return get_mongo_client()[settings.mongodb_test_db_name]


def ensure_indexes(db: Database) -> None:
    """Create required MongoDB indexes idempotently."""
    patients = db["patients"]
    patients.create_index([("ward_id", ASCENDING)])
    patients.create_index([("department_id", ASCENDING)])
    patients.create_index([("doctor_id", ASCENDING)])
    patients.create_index([("status", ASCENDING)])
    patients.create_index([("admission_date", ASCENDING)])
    patients.create_index([("created_at", DESCENDING), ("_id", DESCENDING)])
