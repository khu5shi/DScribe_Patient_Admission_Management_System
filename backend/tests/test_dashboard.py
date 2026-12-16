from fastapi.testclient import TestClient


def test_dashboard_stats(client: TestClient) -> None:
    resp = client.get("/api/v1/dashboard/stats")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_patients"] == 25
    assert data["admitted_patients"] == 17
    assert data["discharged_patients"] == 8
    assert data["todays_admissions"] == 5
    assert len(data["trend"]) == 7
    assert sum(p["admitted"] + p["discharged"] for p in data["trend"]) == 25
