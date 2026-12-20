"""FYP-16: legal-domain classifier.

A TF-IDF (word 1-2 grams + character 3-5 grams) and logistic-regression pipeline trained on
labelled example descriptions in data/training.csv. It returns the most likely of the nine
LawFlow domains, its probability and the next most likely alternatives.
"""
import csv
from pathlib import Path

import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer

from .preprocess import normalise

ROOT = Path(__file__).resolve().parent.parent
TRAINING_FILE = ROOT / "data" / "training.csv"
MODEL_FILE = ROOT / "models" / "domain_classifier.joblib"
MODEL_VERSION = "tfidf-logreg-1"


def read_examples(path: Path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    return [normalise(r["text"]) for r in rows], [r["label"] for r in rows]


def build_pipeline() -> Pipeline:
    features = FeatureUnion([
        ("words", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
        ("chars", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True, min_df=2)),
    ])
    model = LogisticRegression(alpha=0.05, max_iter=3000, class_weight="balanced")
    return Pipeline([("features", features), ("model", model)])


class DomainClassifier:
    def __init__(self, pipeline: Pipeline):
        self.pipeline = pipeline

    @classmethod
    def train(cls, texts, labels):
        return cls(build_pipeline().fit(texts, labels))

    @classmethod
    def load_or_train(cls):
        """Load the saved model, or train one from data/training.csv and save it."""
        if MODEL_FILE.exists():
            return cls(joblib.load(MODEL_FILE))
        clf = cls.train(*read_examples(TRAINING_FILE))
        clf.save()
        return clf

    def save(self):
        MODEL_FILE.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.pipeline, MODEL_FILE)

    def predict(self, text: str) -> dict:
        """text must already be normalised."""
        probs = self.pipeline.predict_proba([text])[0]
        ranked = sorted(zip(self.pipeline.classes_, probs), key=lambda p: p[1], reverse=True)
        return {
            "category": str(ranked[0][0]),
            "confidence": round(float(ranked[0][1]), 3),
            "alternatives": [{"category": str(c), "confidence": round(float(p), 3)} for c, p in ranked[1:4]],
            "modelVersion": MODEL_VERSION,
        }
