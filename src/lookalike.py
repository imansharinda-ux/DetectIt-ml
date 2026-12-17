import re
import json
from pathlib import Path

from src.hosting import ICANN_ONLY, get_host
from src.known_sites import KNOWN_SITES, find_known_site

LOOKALIKE_PATH = Path(__file__).resolve().parents[1] / "models" / "lookalike_brands.json"
GENERIC_ENDINGS = {"com", "net", "org", "io", "co", "app", "dev", "me", "info", "biz"}
MIN_BRAND_LENGTH = 4
MIN_TYPO_LENGTH = 6
LOOKALIKE_SCORE = 0.9
CHARACTERS = "abcdefghijklmnopqrstuvwxyz0123456789-"


def label_of(domain):
    return ICANN_ONLY(domain).domain


def one_change(word):
    changes = set()
    for i in range(len(word) + 1):
        left, right = word[:i], word[i:]
        if right:
            changes.add(left + right[1:])
        if len(right) > 1:
            changes.add(left + right[1] + right[0] + right[2:])
        for character in CHARACTERS:
            if right:
                changes.add(left + character + right[1:])
            changes.add(left + character + right)
    return changes


def build_brand_data(tranco, brand_size, typo_size):
    labels = tranco["domain"].map(label_of)
    known_labels = {label_of(domain) for domain in KNOWN_SITES}
    top = tranco[tranco["rank"] <= brand_size]
    brand_labels = {label for label in set(labels[top.index]) | known_labels if label and len(label) >= MIN_BRAND_LENGTH}
    brand_domains = {
        domain
        for domain in set(top["domain"]) | set(KNOWN_SITES)
        if ICANN_ONLY(domain).suffix in GENERIC_ENDINGS and len(label_of(domain)) >= MIN_BRAND_LENGTH
    }
    typo_labels = set()
    if typo_size:
        typo_labels = {label for label in set(labels[tranco["rank"] <= typo_size]) | known_labels if label and len(label) >= MIN_TYPO_LENGTH}
    near_labels = set().union(*(one_change(label) for label in typo_labels)) if typo_labels else set()
    real = labels.isin(brand_labels | typo_labels | near_labels)
    return {
        "brand_labels": sorted(brand_labels),
        "brand_domains": sorted(brand_domains),
        "real_domains": sorted(set(tranco.loc[real, "domain"]) | set(KNOWN_SITES)),
        "typo_labels": sorted(typo_labels),
    }


class LookalikeChecker:
    def __init__(self, data):
        self.brand_labels = set(data["brand_labels"])
        self.brand_domains = set(data["brand_domains"])
        self.real_domains = set(data["real_domains"])
        self.near = {}
        for label in data["typo_labels"]:
            for change in one_change(label):
                if change not in self.brand_labels and change not in data["typo_labels"]:
                    self.near.setdefault(change, label)

    def check(self, url):
        host = get_host(url)
        if not host or find_known_site(f"https://{host}/") is not None:
            return None
        parts = ICANN_ONLY(host)
        label = parts.domain
        site = parts.top_domain_under_public_suffix
        if site in self.real_domains:
            return None
        tokens = host.split(".")
        for i in range(len(tokens) - 2):
            domain = f"{tokens[i]}.{tokens[i + 1]}"
            if domain in self.brand_domains and tokens[i] != label:
                return {"kind": "brand_in_host", "brand": domain}
        if label in self.brand_labels:
            return {"kind": "brand_other_ending", "brand": label}
        if label in self.near:
            return {"kind": "typo", "brand": self.near[label]}
        return None


def check_hosting_subdomain(self, url):
        parts = ICANN_ONLY(get_host(url))
        domains = {label_of(domain): domain for domain in self.brand_domains}
        for token in re.split(r"[.-]", parts.subdomain):
            if len(token) >= 5 and token in self.brand_labels and token in domains:
                return {"kind": "brand_in_host", "brand": domains[token]}
        return None


LookalikeChecker.check_hosting_subdomain = check_hosting_subdomain


def load_checker(path=LOOKALIKE_PATH):
    if not path.exists():
        return None
    return LookalikeChecker(json.loads(path.read_text(encoding="utf-8")))
