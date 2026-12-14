import re

import tldextract

WITH_PRIVATE_SUFFIXES = tldextract.TLDExtract(suffix_list_urls=(), include_psl_private_domains=True, cache_dir=None)
ICANN_ONLY = tldextract.TLDExtract(suffix_list_urls=(), include_psl_private_domains=False, cache_dir=None)

HOSTING_SERVICES = {
    "000webhostapp.com",
    "codeanyapp.com",
    "gitbook.io",
    "godaddysites.com",
    "hubspotpagebuilder.com",
    "jimdosite.com",
    "mybluehost.me",
    "myqcloud.com",
    "mystrikingly.com",
    "serv00.net",
    "sharepoint.com",
    "site123.me",
    "squarespace.com",
    "studio.site",
    "surge.sh",
    "tilda.ws",
    "ucoz.net",
    "webcindario.com",
    "webnode.page",
    "weebly.com",
    "weeblysite.com",
    "windows.net",
    "wixsite.com",
    "wordpress.com",
    "zohosites.com",
}

HOST_PATTERN = re.compile(r"^(?:[a-z][a-z0-9+.-]*://)?(?:[^@/?#]*@)?([^:/?#]+)", re.IGNORECASE)


def get_host(url):
    match = HOST_PATTERN.match(str(url).strip())
    return match.group(1).lower().rstrip(".") if match else ""


def registered_domain(host):
    return ICANN_ONLY(host).top_domain_under_public_suffix or host


def on_hosting_service(url):
    host = get_host(url)
    private = WITH_PRIVATE_SUFFIXES(host)
    icann = ICANN_ONLY(host)
    if private.suffix != icann.suffix:
        return int(private.domain != "")
    return int(icann.top_domain_under_public_suffix in HOSTING_SERVICES and icann.subdomain not in ("", "www"))
