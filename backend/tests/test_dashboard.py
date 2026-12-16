from fastapi.testclient import TestClient


def test_dashboard_stats(client: TestClient) -> None:
    resp = client.get("/api/v1/dashboard/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_patients"] == 4
    assert data["admitted_patients"] == 3
    assert data["discharged_patients"] == 1
    assert data["todays_admissions"] == 1
    assert len(data["trend"]) >= 1
    assert sum(p["admitted"] + p["discharged"] for p in data["trend"]) == 4
