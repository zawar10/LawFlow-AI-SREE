"""Train the legal-domain classifier and report its accuracy (FYP-16).

Usage:  python train.py
Writes models/domain_classifier.joblib and models/metrics.json.
"""
import json

import numpy as np
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_score

from app.classifier import ROOT, TRAINING_FILE, DomainClassifier, build_pipeline, read_examples

THRESHOLD = 0.5  # must match ML_CONFIDENCE_THRESHOLD in backend/.env


def main():
    texts, labels = read_examples(TRAINING_FILE)
    test_texts, test_labels = read_examples(ROOT / "data" / "test.csv")

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=7)
    cv_scores = cross_val_score(build_pipeline(), texts, labels, cv=cv, scoring="accuracy")

    clf = DomainClassifier.train(texts, labels)
    clf.save()

    results = [clf.predict(t) for t in test_texts]
    predicted = [r["category"] for r in results]
    confidences = np.array([r["confidence"] for r in results])
    confident = confidences >= THRESHOLD
    correct = np.array(predicted) == np.array(test_labels)

    metrics = {
        "trainingExamples": len(texts),
        "testExamples": len(test_texts),
        "crossValidationAccuracy": round(float(cv_scores.mean()), 3),
        "testAccuracy": round(accuracy_score(test_labels, predicted), 3),
        "testMacroF1": round(f1_score(test_labels, predicted, average="macro"), 3),
        "threshold": THRESHOLD,
        "shareAboveThreshold": round(float(confident.mean()), 3),
        "accuracyAboveThreshold": round(float(correct[confident].mean()), 3) if confident.any() else None,
        "mistakes": [
            {"text": t, "expected": e, "predicted": p, "confidence": float(c)}
            for t, e, p, c in zip(test_texts, test_labels, predicted, confidences) if e != p
        ],
    }
    (ROOT / "models" / "metrics.json").write_text(json.dumps(metrics, indent=2))
    print(classification_report(test_labels, predicted, digits=3))
    print(json.dumps({k: v for k, v in metrics.items() if k != "mistakes"}, indent=2))
    for m in metrics["mistakes"]:
        print(f"  MISS {m['expected']} -> {m['predicted']} ({m['confidence']:.2f}): {m['text']}")


if __name__ == "__main__":
    main()
