import pytest
from fastapi.testclient import TestClient
from pymongo.database import Database

from app.database.connection import get_test_db
from app.database.seed import seed_database
from app.dependencies.database import get_database
from app.main import app


@pytest.fixture
def test_db() -> Database:
    """Provide a clean, seeded test database isolated from production data."""
    db = get_test_db()
    for name in ("patients", "doctors", "wards", "departments"):
        db[name].delete_many({})
    seed_database(db)
    yield db
    for name in ("patients", "doctors", "wards", "departments"):
        db[name].delete_many({})


@pytest.fixture
def client(test_db: Database) -> TestClient:
    """Provide a FastAPI TestClient wired to the isolated test database."""

    def _override_get_database() -> Database:
        return test_db

    app.dependency_overrides[get_database] = _override_get_database
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
