"""LawFlow NLP service: legal-domain detection for LawFlow AI Version 2.0.

FYP-14 set up the service and its contract; FYP-16 adds the trained classifier.
Run with:  uvicorn app.main:app --port 8000
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from .classifier import MODEL_VERSION, DomainClassifier
from .preprocess import normalise

MODEL = {"classifier": None}


def load_model():
    """Load the saved classifier, training it from data/training.csv on first start."""
    return DomainClassifier.load_or_train()


@asynccontextmanager
async def lifespan(app: FastAPI):
    MODEL["classifier"] = load_model()
    yield
    MODEL["classifier"] = None


app = FastAPI(title="LawFlow NLP service", version="0.2.0", lifespan=lifespan)


class ClassifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


@app.get("/health")
def health():
    return {"status": "ok", "modelLoaded": MODEL["classifier"] is not None, "modelVersion": MODEL_VERSION}


@app.post("/classify")
def classify(request: ClassifyRequest):
    """Return the most likely legal domain, its probability and up to three alternatives.
    The text is not stored or logged."""
    text = normalise(request.text)
    if not text:
        raise HTTPException(status_code=422, detail="The text is empty")
    if MODEL["classifier"] is None:
        raise HTTPException(status_code=503, detail="The classification model is not loaded")
    return MODEL["classifier"].predict(text)
