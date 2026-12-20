from fastapi.testclient import TestClient

from app.classifier import TRAINING_FILE, DomainClassifier, read_examples
from app.main import app
from app.preprocess import normalise

CATEGORIES = {"fraud", "harassment", "cybercrime", "property", "family", "tenancy", "employment", "consumer", "theft"}


def test_training_data_covers_all_nine_domains():
    _, labels = read_examples(TRAINING_FILE)
    assert set(labels) == CATEGORIES
    assert min(labels.count(c) for c in CATEGORIES) >= 20


def test_predicts_clear_examples():
    clf = DomainClassifier.train(*read_examples(TRAINING_FILE))
    cases = {
        "someone hacked my instagram and is asking my friends for money": "cybercrime",
        "my landlord will not return my security deposit": "tenancy",
        "my employer has not paid my salary for three months": "employment",
        "two men snatched my phone and the police will not register an fir": "theft",
    }
    for text, expected in cases.items():
        result = clf.predict(normalise(text))
        assert result["category"] == expected, (text, result)
        assert 0 < result["confidence"] <= 1
        assert len(result["alternatives"]) == 3


def test_classify_endpoint_returns_a_domain_and_confidence():
    with TestClient(app) as client:
        res = client.post("/classify", json={"text": "My husband has not paid maintenance for our children"})
        assert res.status_code == 200
        body = res.json()
        assert body["category"] == "family"
        assert body["category"] in CATEGORIES
        assert all(a["category"] in CATEGORIES for a in body["alternatives"])
        assert client.get("/health").json()["modelLoaded"] is True
