import json
import re
from pathlib import Path

import pandas as pd
from xgboost import XGBClassifier

from src.features import build_all_url_features, standardise_url
from src.known_sites import find_known_site

MODEL_DIR = Path(__file__).resolve().parents[1] / "models"
MODEL_PATH = MODEL_DIR / "detectit_xgboost.json"
INFO_PATH = MODEL_DIR / "model_info.json"

KNOWN_SITE_LIMIT = 0.05
SHARED_CONTENT_LIMIT = 0.2

URL_PARTS = re.compile(r"^([a-z][a-z0-9+.-]*://)?([^/?#]*)(.*)$", re.IGNORECASE | re.DOTALL)


def prepare_url(url):
    scheme, website, rest = URL_PARTS.match(str(url).strip()).groups()
    scheme = (scheme or "https://").lower()
    return standardise_url(f"{scheme}{website.lower()}{rest}")


class PhishingDetector:
    def __init__(self, model_path=MODEL_PATH, info_path=INFO_PATH):
        self.info = json.loads(Path(info_path).read_text(encoding="utf-8"))
        self.features = self.info["features"]
        self.cutoff = self.info["cutoff"]
        self.model = XGBClassifier()
        self.model.load_model(model_path)

    def make_features(self, urls):
        urls = pd.Series(urls, dtype=str).map(prepare_url)
        return build_all_url_features(urls)[self.features]

    def predict_proba(self, urls):
        return self.model.predict_proba(self.make_features(urls))[:, 1]

    def predict(self, url):
        model_probability = float(self.predict_proba([url])[0])
        known_site = find_known_site(prepare_url(url))
        probability = model_probability
        if known_site:
            limit = SHARED_CONTENT_LIMIT if known_site["shared_content"] else KNOWN_SITE_LIMIT
            probability = min(model_probability, limit)
        return {
            "url": url,
            "phishing_probability": probability,
            "model_probability": model_probability,
            "is_phishing": probability >= self.cutoff,
            "known_site": known_site,
        }
