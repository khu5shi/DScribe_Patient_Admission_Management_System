from fastapi.testclient import TestClient
from pymongo.database import Database

from app.database.seed import seed_database


def test_seed_is_idempotent(test_db: Database) -> None:
    initial_patients = test_db["patients"].count_documents({})
    assert initial_patients == 25

    summary = seed_database(test_db)
    assert summary["wards"] == 3
    assert summary["departments"] == 4
    assert summary["doctors"] == 4
    assert summary["patients_inserted"] == 0

    assert test_db["wards"].count_documents({}) == 3
    assert test_db["departments"].count_documents({}) == 4
    assert test_db["doctors"].count_documents({}) == 4
    assert test_db["patients"].count_documents({}) == initial_patients


def test_list_wards(client: TestClient) -> None:
    response = client.get("/api/v1/wards")
    assert response.status_code == 200
    names = {item["name"] for item in response.json()}
    assert names == {"General Ward", "ICU", "Private Ward"}


def test_list_departments(client: TestClient) -> None:
    response = client.get("/api/v1/departments")
    assert response.status_code == 200
    names = {item["name"] for item in response.json()}
    assert names == {"Cardiology", "Neurology", "Orthopedics", "Dermatology"}


def test_list_doctors_filtered_and_invalid_id(client: TestClient) -> None:
    all_resp = client.get("/api/v1/doctors")
    assert all_resp.status_code == 200
    assert len(all_resp.json()) == 4

    depts = client.get("/api/v1/departments").json()
    cardiology = next(d for d in depts if d["name"] == "Cardiology")

    filtered_resp = client.get(f"/api/v1/doctors?department_id={cardiology['id']}")
    assert filtered_resp.status_code == 200
    doctors = filtered_resp.json()
    assert len(doctors) == 1
    assert doctors[0]["name"] == "Dr. Sharma"

    bad_resp = client.get("/api/v1/doctors?department_id=not-an-object-id")
    assert bad_resp.status_code == 400
    body = bad_resp.json()
    assert body["error"]["code"] == "INVALID_OBJECT_ID"
