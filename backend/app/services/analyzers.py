"""Heuristic URL and sender analysers used by the learning tools.

These are educational heuristics, not a threat-intelligence verdict: they explain
*why* something looks risky so learners build the habit of checking.
"""
import ipaddress
import re
from urllib.parse import parse_qs, unquote, urlsplit

SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
              "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "rebrand.ly"}
SUSPICIOUS_TLDS = {"zip", "mov", "xyz", "top", "tk", "ml", "ga", "cf", "gq", "click", "country",
                   "work", "rest", "win", "loan", "men", "icu", "cam", "kim", "support", "live"}
TWO_LEVEL_SUFFIXES = {"co.uk", "org.uk", "ac.uk", "gov.uk", "co.in", "org.in", "net.in", "ac.in",
                      "gov.in", "com.au", "net.au", "com.br", "co.jp", "co.za", "com.sg", "com.mx"}
KEYWORDS = ["login", "signin", "sign-in", "verify", "verification", "update", "secure", "account",
            "password", "confirm", "banking", "wallet", "unlock", "suspend", "invoice", "payment",
            "billing", "auth", "reset", "webscr", "credential"]
BRANDS = ["brightwave", "docuvault", "parcelswift", "corvane", "paypal", "microsoft", "office365",
          "outlook", "google", "apple", "icloud", "amazon", "netflix", "facebook", "instagram",
          "whatsapp", "linkedin", "dropbox", "adobe", "sbi", "hdfc", "icici", "axisbank", "paytm",
          "phonepe", "flipkart", "fedex", "dhl", "bluedart"]
FREE_MAIL = {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "proton.me", "protonmail.com",
             "icloud.com", "aol.com", "yandex.com", "mail.com", "gmx.com", "rediffmail.com"}
HOMOGLYPHS = str.maketrans({"0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a"})

WEIGHT = {"high": 30, "medium": 15, "low": 6, "info": 0}


def registered_domain(host: str) -> str:
    parts = host.split(".")
    if len(parts) >= 3 and ".".join(parts[-2:]) in TWO_LEVEL_SUFFIXES:
        return ".".join(parts[-3:])
    return ".".join(parts[-2:]) if len(parts) >= 2 else host


def _levenshtein(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def _normalise_label(label: str) -> str:
    return label.lower().translate(HOMOGLYPHS).replace("rn", "m").replace("vv", "w")


def _lookalike_brand(label: str) -> str | None:
    """Return the brand a domain label imitates (typo/homoglyph), or None."""
    raw = label.lower()
    for chunk in re.split(r"[-_]", raw):
        if chunk in BRANDS:
            return None  # exact brand token
    norm = _normalise_label(raw)
    for brand in BRANDS:
        if raw == brand:
            return None
        if norm == brand:
            return brand
        if len(brand) >= 5 and abs(len(raw) - len(brand)) <= 1 and _levenshtein(raw, brand) == 1:
            return brand
    return None


def _verdict(score: int) -> dict:
    if score >= 50:
        return {"label": "Likely malicious", "level": "critical"}
    if score >= 30:
        return {"label": "Suspicious", "level": "warning"}
    return {"label": "No strong warning signs", "level": "good"}


def analyze_url(raw_url: str) -> dict:
    findings: list[dict] = []

    def add(sev, title, detail):
        findings.append({"severity": sev, "title": title, "detail": detail})

    url = raw_url.strip()
    lowered = url.lower()
    if lowered.startswith(("javascript:", "data:", "vbscript:")):
        add("high", "Script or data URL", "This is not a web address - it runs code or embeds content directly. Never click these.")
        return {"input": raw_url, "normalized": url, "parts": None, "findings": findings,
                "score": 100, "verdict": _verdict(100)}

    if "://" not in url:
        url = "http://" + url
        add("info", "No scheme given", "Assumed http://. Real links in emails always include https:// or http://.")

    try:
        parts = urlsplit(url)
        host = (parts.hostname or "").lower().rstrip(".")
        port = parts.port
    except ValueError:
        add("high", "Malformed URL", "The address could not be parsed - a common trick to confuse filters.")
        return {"input": raw_url, "normalized": url, "parts": None, "findings": findings,
                "score": 60, "verdict": _verdict(60)}

    if not host:
        add("high", "No host", "There is no domain name in this address.")
        return {"input": raw_url, "normalized": url, "parts": None, "findings": findings,
                "score": 60, "verdict": _verdict(60)}

    is_ip = False
    try:
        ipaddress.ip_address(host.strip("[]"))
        is_ip = True
    except ValueError:
        pass

    reg = host if is_ip else registered_domain(host)
    sub = "" if is_ip else host[: -len(reg)].rstrip(".")
    tld = reg.split(".")[-1] if not is_ip else ""
    reg_label = reg.split(".")[0]

    # --- checks ---
    if parts.scheme == "http":
        add("medium", "Not encrypted (http)", "Data sent to this page is not encrypted. Note: https alone does NOT mean a site is safe - attackers use https too.")
    elif parts.scheme == "https":
        add("info", "Uses https", "The connection is encrypted, but that only means nobody can eavesdrop - not that the site is legitimate.")

    if is_ip:
        add("high", "Raw IP address instead of a domain", "Legitimate organisations link to named domains, not bare IP addresses.")
    if "@" in (parts.netloc or ""):
        add("high", "'@' trick in the address", "Everything before '@' is ignored by the browser. The real destination is the part after it.")
    if "xn--" in host:
        add("high", "Punycode / internationalised domain", "The domain uses encoded Unicode characters that can imitate familiar letters (e.g. Cyrillic 'а' vs Latin 'a').")
    if reg in SHORTENERS:
        add("medium", "URL shortener", "Shorteners hide the real destination. Expand the link with a preview service before trusting it.")
    if tld in SUSPICIOUS_TLDS:
        add("medium", f"Uncommon top-level domain (.{tld})", "This TLD is cheap and frequently abused in phishing campaigns.")
    if port and port not in (80, 443):
        add("medium", f"Non-standard port :{port}", "Normal websites don't need a custom port in the link.")
    if sub and sub.count(".") >= 2:
        add("medium", "Many sub-domains", f"'{sub}' is a long chain of sub-domains, often used to push the real domain out of view on mobile.")

    if not is_ip:
        mentioned = [b for b in BRANDS if b in sub.replace("-", "") or b in parts.path.lower()]
        if mentioned and not any(b in reg_label for b in mentioned):
            add("high", f"Brand name used outside the real domain",
                f"'{mentioned[0]}' appears in the sub-domain or path, but the domain you're actually visiting is '{reg}'.")
        look = _lookalike_brand(reg_label)
        if look:
            add("high", f"Look-alike of '{look}'",
                f"'{reg_label}' is one character (or a swapped look-alike character) away from '{look}'. This is called typosquatting.")
        brand_hyphen = [b for b in BRANDS if b in reg_label and reg_label != b and "-" in reg_label]
        if brand_hyphen:
            add("high", "Brand combined with extra words",
                f"'{reg}' adds words to '{brand_hyphen[0]}'. Companies rarely use hyphenated variants like this for logins or payments.")
        elif reg_label.count("-") >= 2:
            add("low", "Many hyphens in the domain", "Domains like secure-account-update-portal are typical of throwaway phishing sites.")

    hits = sorted({k for k in KEYWORDS if k in lowered})
    if hits:
        add("low", "Bait keywords", "Contains words commonly used in credential lures: " + ", ".join(hits[:6]) + ".")

    qs = parse_qs(parts.query)
    redirect_keys = [k for k in qs if k.lower() in {"url", "redirect", "next", "return", "goto", "dest", "continue", "r", "u"}]
    if any(v.startswith(("http", "//")) for k in redirect_keys for v in qs[k]):
        add("medium", "Redirect parameter", "The link passes another web address as a parameter - a trusted site may bounce you to a malicious one (open redirect).")
    if "%" in url and unquote(url) != url and re.search(r"%[0-9a-fA-F]{2}", parts.netloc + parts.path):
        add("low", "Encoded characters", "Percent-encoding in the host or path can be used to hide the true destination.")
    if len(url) > 100:
        add("low", "Very long URL", f"{len(url)} characters. Long addresses can hide the real domain off-screen.")

    score = min(100, sum(WEIGHT[f["severity"]] for f in findings))
    return {
        "input": raw_url,
        "normalized": url,
        "parts": {"scheme": parts.scheme, "subdomain": sub, "domain": reg, "tld": tld,
                  "port": port, "path": parts.path, "query": parts.query, "is_ip": is_ip},
        "findings": sorted(findings, key=lambda f: -WEIGHT[f["severity"]]),
        "score": score,
        "verdict": _verdict(score),
    }


def analyze_sender(display_name: str, from_email: str, reply_to: str | None, trusted_domain: str) -> dict:
    findings: list[dict] = []

    def add(sev, title, detail):
        findings.append({"severity": sev, "title": title, "detail": detail})

    from_email = from_email.strip().lower()
    trusted_domain = trusted_domain.strip().lower()
    domain = from_email.split("@")[-1] if "@" in from_email else ""
    if not domain:
        add("high", "Malformed address", "The sender address has no domain.")
    else:
        reg = registered_domain(domain)
        if domain in FREE_MAIL:
            add("medium", "Free webmail address", f"Sent from {domain}. Executives, banks and vendors don't send official requests from personal webmail.")
        if trusted_domain and reg != registered_domain(trusted_domain):
            look = _normalise_label(reg.split(".")[0]) == _normalise_label(trusted_domain.split(".")[0]) or \
                _levenshtein(reg.split(".")[0], trusted_domain.split(".")[0]) <= 1
            if look:
                add("high", "Look-alike of your organisation's domain", f"'{reg}' imitates '{trusted_domain}'.")
            elif trusted_domain.split(".")[0] in reg:
                add("high", "Organisation name inside an external domain", f"'{reg}' contains your company name but is not '{trusted_domain}'.")
            else:
                add("info", "External sender", f"Not from {trusted_domain}. Fine for vendors you know - verify anything unexpected.")
        url_check = analyze_url("https://" + domain)
        for f in url_check["findings"]:
            if f["severity"] in ("high", "medium") and "Look-alike" in f["title"] and not any(x["title"].startswith("Look-alike") for x in findings):
                findings.append(f)
        dn = display_name.lower()
        if dn and "@" in dn and from_email not in dn:
            add("high", "Display name contains a different email", "The display name shows one address while the real sender is another.")
        if dn and trusted_domain.split(".")[0] in dn.replace(" ", "") and reg != registered_domain(trusted_domain):
            add("medium", "Display name impersonates your organisation", "The friendly name claims to be internal, but the address is external.")
    if reply_to:
        rt = reply_to.strip().lower()
        rt_domain = rt.split("@")[-1]
        if rt != from_email:
            sev = "high" if registered_domain(rt_domain) != registered_domain(domain) else "low"
            add(sev, "Reply-To differs from sender", f"Replies would go to {rt}, not {from_email}. Common in invoice and CEO fraud.")
    if not findings:
        add("info", "No obvious sender red flags", "Still verify unexpected requests through a channel you already trust.")
    score = min(100, sum(WEIGHT[f["severity"]] for f in findings))
    return {"domain": domain, "findings": sorted(findings, key=lambda f: -WEIGHT[f["severity"]]),
            "score": score, "verdict": _verdict(score)}
