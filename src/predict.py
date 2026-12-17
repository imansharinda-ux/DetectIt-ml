import json
import re
from pathlib import Path

import joblib
import pandas as pd
from xgboost import XGBClassifier

from src.features import build_all_url_features, standardise_url
from src.hosting import get_host, on_hosting_service
from src.known_sites import find_known_site
from src.lookalike import LOOKALIKE_SCORE, load_checker
from src.site_checks import adjust_score, live_checks_enabled, registered_domain, run_checks

MODEL_DIR = Path(__file__).resolve().parents[1] / "models"
MODEL_PATH = MODEL_DIR / "detectit_xgboost.json"
INFO_PATH = MODEL_DIR / "model_info.json"

KNOWN_SITE_LIMIT = 0.05
SHARED_CONTENT_LIMIT = 0.2
SHARED_HOSTING_LIMIT = 0.45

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
        self.uses_url_words = self.info.get("uses_url_words", False)
        if self.uses_url_words:
            self.model = joblib.load(Path(info_path).parent / self.info["model_file"])
        else:
            self.model = XGBClassifier()
            self.model.load_model(model_path)
        self.lookalike_checker = load_checker()

    def make_features(self, urls):
        urls = pd.Series(urls, dtype=str).map(prepare_url)
        features = build_all_url_features(urls)
        features["OnHostingService"] = urls.map(on_hosting_service).to_numpy()
        features = features[self.features]
        if self.uses_url_words:
            features["url"] = urls.to_numpy()
        return features

    def predict_proba(self, urls):
        return self.model.predict_proba(self.make_features(urls))[:, 1]

    def predict(self, url, live_checks=False):
        model_probability = float(self.predict_proba([url])[0])
        prepared = prepare_url(url)
        known_site = find_known_site(prepared)
        probability = model_probability
        if known_site:
            limit = SHARED_CONTENT_LIMIT if known_site["shared_content"] else KNOWN_SITE_LIMIT
            probability = min(model_probability, limit)
        lookalike = None
        if known_site is None and self.lookalike_checker is not None:
            lookalike = self.lookalike_checker.check(prepared)
            if lookalike:
                probability = max(probability, LOOKALIKE_SCORE)
        checks = None
        reasons = []
        if live_checks and live_checks_enabled():
            checks = run_checks(prepared, full=known_site is None)
            if checks["in_blocklist"] or (known_site is None and lookalike is None):
                probability, reasons = adjust_score(probability, checks)
        shared_hosting = None
        blocklisted = bool(checks and checks["in_blocklist"])
        hosted = known_site is None and on_hosting_service(prepared)
        if hosted and lookalike is None and self.lookalike_checker is not None:
            lookalike = self.lookalike_checker.check_hosting_subdomain(prepared)
            if lookalike:
                probability = max(probability, LOOKALIKE_SCORE)
        if hosted and lookalike is None and not blocklisted:
            service = registered_domain(get_host(prepared))[0]
            shared_hosting = {"service": service}
            probability = min(probability, SHARED_HOSTING_LIMIT)
        return {
            "url": url,
            "phishing_probability": probability,
            "model_probability": model_probability,
            "is_phishing": probability >= self.cutoff,
            "known_site": known_site,
            "lookalike": lookalike,
            "shared_hosting": shared_hosting,
            "checks": checks,
            "check_reasons": reasons,
        }
