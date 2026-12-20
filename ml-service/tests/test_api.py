from fastapi.testclient import TestClient

from app.main import app


def test_health_reports_ok():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"


def test_rejects_empty_and_too_long_text():
    with TestClient(app) as client:
        assert client.post("/classify", json={"text": ""}).status_code == 422
        assert client.post("/classify", json={"text": "a" * 2001}).status_code == 422
