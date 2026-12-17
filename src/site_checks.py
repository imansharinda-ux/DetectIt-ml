import json
import os
import socket
import ssl
import threading
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

from src.hosting import ICANN_ONLY, WITH_PRIVATE_SUFFIXES, get_host
from src.known_sites import find_known_site

TIMEOUT = 4
FEED_URL = "https://raw.githubusercontent.com/openphish/public_feed/refs/heads/main/feed.txt"
FEED_MAX_AGE = 3600
RDAP_URL = "https://rdap.org/domain/{}"

VERY_NEW_DAYS = 30
NEW_DAYS = 180
OLD_DAYS = 3 * 365

NEW_DOMAIN_SCORE = 0.6
OLD_DOMAIN_LIMIT = 0.35
STRONG_MODEL_SCORE = 0.95
BLOCKLIST_SCORE = 0.99

_feed = {"time": 0.0, "urls": set(), "hosts": set()}
_feed_lock = threading.Lock()
_age_cache = {}


def live_checks_enabled():
    return os.environ.get("DETECTIT_LIVE_CHECKS", "1") != "0"


def fetch_text(url, timeout=TIMEOUT):
    request = urllib.request.Request(url, headers={"User-Agent": "DetectIt/2.0", "Accept": "application/rdap+json, text/plain, */*"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode("utf-8", errors="replace")


def is_trusted_host(host):
    return find_known_site(f"https://{host}/") is not None


def load_feed(fetch=fetch_text):
    with _feed_lock:
        if time.time() - _feed["time"] < FEED_MAX_AGE and _feed["urls"]:
            return _feed
        try:
            urls = {line.strip().lower().rstrip("/") for line in fetch(FEED_URL, timeout=8).splitlines() if line.strip()}
        except Exception:
            return _feed if _feed["urls"] else None
        hosts = {get_host(url) for url in urls}
        _feed.update(time=time.time(), urls=urls, hosts={host for host in hosts if not is_trusted_host(host)})
        return _feed


def check_blocklist(url, fetch=fetch_text):
    feed = load_feed(fetch)
    if feed is None:
        return None
    clean = url.strip().lower().rstrip("/")
    host = get_host(url)
    return clean in feed["urls"] or host in feed["hosts"]


def registered_domain(host):
    private = WITH_PRIVATE_SUFFIXES(host)
    icann = ICANN_ONLY(host)
    on_hosting = private.suffix != icann.suffix
    return icann.top_domain_under_public_suffix or None, on_hosting


def parse_registration_date(rdap):
    for event in rdap.get("events", []):
        if event.get("eventAction") == "registration" and event.get("eventDate"):
            return datetime.fromisoformat(event["eventDate"].replace("Z", "+00:00"))
    return None


def check_domain_age(domain, fetch=fetch_text):
    if domain in _age_cache:
        return _age_cache[domain]
    try:
        registered = parse_registration_date(json.loads(fetch(RDAP_URL.format(domain))))
    except Exception:
        return None
    if registered is None:
        return None
    if registered.tzinfo is None:
        registered = registered.replace(tzinfo=timezone.utc)
    days = (datetime.now(timezone.utc) - registered).days
    _age_cache[domain] = {"registered": registered.date().isoformat(), "days": days}
    return _age_cache[domain]


def check_dns(host):
    try:
        socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)
        return True
    except (socket.gaierror, UnicodeError, OSError):
        return False


def certificate_issuer(cert):
    fields = dict(item[0] for item in cert.get("issuer", ()))
    return fields.get("organizationName") or fields.get("commonName")


def check_certificate(host, port=443):
    context = ssl.create_default_context()
    try:
        with socket.create_connection((host, port), timeout=TIMEOUT) as sock:
            with context.wrap_socket(sock, server_hostname=host) as tls:
                cert = tls.getpeercert()
    except ssl.SSLCertVerificationError as error:
        return {"valid": False, "reason": error.verify_message or "certificate not trusted"}
    except (OSError, ssl.SSLError, UnicodeError):
        return None
    not_before = datetime.fromtimestamp(ssl.cert_time_to_seconds(cert["notBefore"]), timezone.utc)
    return {
        "valid": True,
        "issuer": certificate_issuer(cert),
        "days_old": (datetime.now(timezone.utc) - not_before).days,
    }


def run_checks(url, full=True, fetch=fetch_text):
    host = get_host(url)
    domain, on_hosting = registered_domain(host)
    with ThreadPoolExecutor(max_workers=3) as pool:
        blocklist = pool.submit(check_blocklist, url, fetch)
        age = pool.submit(check_domain_age, domain, fetch) if full and domain and not on_hosting else None
        resolves = pool.submit(check_dns, host) if full else None
        dns_ok = resolves.result() if resolves else None
        certificate = check_certificate(host) if dns_ok else None
        return {
            "domain": domain,
            "on_hosting_service": on_hosting,
            "in_blocklist": blocklist.result(),
            "domain_age": age.result() if age else None,
            "resolves": dns_ok,
            "certificate": certificate,
        }


def adjust_score(score, checks):
    reasons = []
    if checks is None:
        return score, reasons
    if checks["in_blocklist"]:
        return max(score, BLOCKLIST_SCORE), ["blocklist"]
    age = checks["domain_age"]
    certificate = checks["certificate"]
    if age is not None and age["days"] < VERY_NEW_DAYS:
        score = max(score, NEW_DOMAIN_SCORE)
        reasons.append("very_new_domain")
    elif (
        age is not None
        and age["days"] >= OLD_DAYS
        and certificate is not None
        and certificate["valid"]
        and not checks["on_hosting_service"]
        and score < STRONG_MODEL_SCORE
    ):
        score = min(score, OLD_DOMAIN_LIMIT)
        reasons.append("old_domain_with_valid_certificate")
    return score, reasons
