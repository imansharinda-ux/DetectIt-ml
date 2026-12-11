import os
import sys
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

sys.path.append(str(Path(__file__).resolve().parents[1]))
from src.predict import PhishingDetector

ALLOWED_ORIGINS = [origin for origin in os.getenv("DETECTIT_ALLOWED_ORIGINS", "").split(",") if origin.strip()]
LOCAL_ORIGINS = r"http://(localhost|127\.0\.0\.1)(:\d+)?"

detector = PhishingDetector()
app = FastAPI(title="DetectIt API", version="2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in ALLOWED_ORIGINS],
    allow_origin_regex=LOCAL_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class UrlRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)


class KnownSite(BaseModel):
    domain: str
    name: str
    shared_content: bool


class Prediction(BaseModel):
    url: str
    phishing_probability: float
    model_probability: float
    is_phishing: bool
    known_site: KnownSite | None
    model: str


@app.get("/health")
def health():
    return {"status": "ok", "model": f"{detector.info['model']} ({detector.info['version']})"}


@app.post("/predict", response_model=Prediction)
def predict(request: UrlRequest):
    url = request.url.strip()
    if not url:
        raise HTTPException(status_code=422, detail="The URL is empty")
    result = detector.predict(url)
    return {**result, "model": f"{detector.info['model']} ({detector.info['version']})"}
