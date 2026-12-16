from datetime import timedelta

from bson import ObjectId
from fastapi.testclient import TestClient

from app.core.dates import today_ist


def _get_lookups(client: TestClient) -> dict:
    wards = {w["name"]: w["id"] for w in client.get("/api/v1/wards").json()}
    departments = {d["name"]: d["id"] for d in client.get("/api/v1/departments").json()}
    doctors = {d["name"]: d for d in client.get("/api/v1/doctors").json()}
    return {"wards": wards, "departments": departments, "doctors": doctors}


def _valid_payload(lookups: dict) -> dict:
    return {
        "name": "  Rahul   Sharma ",  # invalid spacing unless trimmed; let's use single space
        "age": 35,
        "gender": "Male",
        "ward_id": lookups["wards"]["ICU"],
        "department_id": lookups["departments"]["Cardiology"],
        "doctor_id": lookups["doctors"]["Dr. Sharma"]["id"],
        "admission_date": today_ist().isoformat(),
    }


def test_create_patient_success_and_get(client: TestClient) -> None:
    lookups = _get_lookups(client)
    payload = _valid_payload(lookups)
    payload["name"] = "  Rahul Sharma  "

    resp = client.post("/api/v1/patients", json=payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Rahul Sharma"
    assert data["status"] == "Admitted"
    assert data["ward_name"] == "ICU"
    assert data["department_name"] == "Cardiology"
    assert data["doctor_name"] == "Dr. Sharma"

    get_resp = client.get(f"/api/v1/patients/{data['id']}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == data["id"]


def test_create_patient_validation_errors(client: TestClient) -> None:
    lookups = _get_lookups(client)
    base = _valid_payload(lookups)
    base["name"] = "Rahul Sharma"

    # Invalid name (digits)
    bad_name = {**base, "name": "Rahul123"}
    r1 = client.post("/api/v1/patients", json=bad_name)
    assert r1.status_code == 422
    assert "name" in r1.json()["error"]["fields"]

    # Invalid name (double space)
    bad_space = {**base, "name": "Rahul  Sharma"}
    assert client.post("/api/v1/patients", json=bad_space).status_code == 422

    # Invalid age (out of range & bool/float)
    for bad_age in (-1, 121, 12.5, True):
        r_age = client.post("/api/v1/patients", json={**base, "age": bad_age})
        assert r_age.status_code == 422
        assert "age" in r_age.json()["error"]["fields"]

    # Future admission date in Asia/Kolkata
    tomorrow = (today_ist() + timedelta(days=1)).isoformat()
    r_date = client.post("/api/v1/patients", json={**base, "admission_date": tomorrow})
    assert r_date.status_code == 422
    assert "admission_date" in r_date.json()["error"]["fields"]

    # Unknown extra field (e.g. status)
    r_extra = client.post("/api/v1/patients", json={**base, "status": "Discharged"})
    assert r_extra.status_code == 422


def test_invalid_and_nonexistent_ids_and_mismatch(client: TestClient) -> None:
    lookups = _get_lookups(client)
    base = _valid_payload(lookups)
    base["name"] = "Anita Desai"

    # Invalid ObjectId -> 400
    r_bad_oid = client.post("/api/v1/patients", json={**base, "ward_id": "bad-id"})
    assert r_bad_oid.status_code == 400
    assert r_bad_oid.json()["error"]["code"] == "INVALID_OBJECT_ID"

    # Non-existent ObjectId -> 422
    missing_oid = str(ObjectId())
    r_missing = client.post("/api/v1/patients", json={**base, "ward_id": missing_oid})
    assert r_missing.status_code == 422
    assert r_missing.json()["error"]["code"] == "INVALID_REFERENCE"

    # Doctor-department mismatch -> 422
    r_mismatch = client.post(
        "/api/v1/patients",
        json={
            **base,
            "department_id": lookups["departments"]["Cardiology"],
            "doctor_id": lookups["doctors"]["Dr. Verma"]["id"],  # Neurology
        },
    )
    assert r_mismatch.status_code == 422
    assert r_mismatch.json()["error"]["code"] == "DOCTOR_DEPARTMENT_MISMATCH"


def test_search_combined_filters_and_pagination(client: TestClient) -> None:
    lookups = _get_lookups(client)

    # Search by name (case-insensitive)
    r_search = client.get("/api/v1/patients?search=aarav")
    assert r_search.status_code == 200
    assert r_search.json()["total"] == 1
    assert r_search.json()["items"][0]["name"] == "Aarav Patel"

    # Regex special chars in search should not crash or match everything
    r_regex = client.get("/api/v1/patients?search=.*")
    assert r_regex.status_code == 200
    assert r_regex.json()["total"] == 0

    # Combined filters
    r_combo = client.get(
        "/api/v1/patients",
        params={
            "search": "priya",
            "ward_id": lookups["wards"]["General Ward"],
            "department_id": lookups["departments"]["Neurology"],
            "doctor_id": lookups["doctors"]["Dr. Verma"]["id"],
        },
    )
    assert r_combo.status_code == 200
    assert r_combo.json()["total"] == 1
    assert r_combo.json()["items"][0]["name"] == "Priya Nair"

    # Pagination
    r_page = client.get("/api/v1/patients?page=1&limit=2")
    assert r_page.status_code == 200
    page_data = r_page.json()
    assert len(page_data["items"]) == 2
    assert page_data["total"] == 25
    assert page_data["total_pages"] == 13

    # Filter by status and admission_date
    r_discharged = client.get("/api/v1/patients?status=Discharged")
    assert r_discharged.status_code == 200
    assert r_discharged.json()["total"] == 8

    r_today = client.get(f"/api/v1/patients?admission_date={today_ist().isoformat()}")
    assert r_today.status_code == 200
    assert r_today.json()["total"] == 5


def test_update_discharge_and_delete(client: TestClient) -> None:
    lookups = _get_lookups(client)
    payload = _valid_payload(lookups)
    payload["name"] = "Kiran Rao"

    created = client.post("/api/v1/patients", json=payload).json()
    pid = created["id"]

    # Discharge -> 200
    r_dis = client.patch(f"/api/v1/patients/{pid}/discharge")
    assert r_dis.status_code == 200
    assert r_dis.json()["status"] == "Discharged"

    # Double discharge -> 409
    r_dis_again = client.patch(f"/api/v1/patients/{pid}/discharge")
    assert r_dis_again.status_code == 409
    assert r_dis_again.json()["error"]["code"] == "ALREADY_DISCHARGED"

    # Discharged patient can still be edited, status stays Discharged
    r_edit = client.put(
        f"/api/v1/patients/{pid}",
        json={**payload, "name": "Kiran K Rao", "age": 36},
    )
    assert r_edit.status_code == 200
    assert r_edit.json()["name"] == "Kiran K Rao"
    assert r_edit.json()["age"] == 36
    assert r_edit.json()["status"] == "Discharged"

    # Delete -> 204, then get -> 404
    r_del = client.delete(f"/api/v1/patients/{pid}")
    assert r_del.status_code == 204

    r_get = client.get(f"/api/v1/patients/{pid}")
    assert r_get.status_code == 404
    assert r_get.json()["error"]["code"] == "PATIENT_NOT_FOUND"
