"""
Indian address helpers: states, mobile numbers and PIN code lookup.
"""

import json
import re
import urllib.request

STATES = [
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
    "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
    "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
]

# Older or alternative spellings used in postal data.
STATE_ALIASES = {
    "pondicherry": "Puducherry",
    "chattisgarh": "Chhattisgarh",
    "orissa": "Odisha",
    "uttaranchal": "Uttarakhand",
    "new delhi": "Delhi",
    "andaman and nicobar": "Andaman and Nicobar Islands",
    "dadra and nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman and diu": "Dadra and Nagar Haveli and Daman and Diu",
}

# First digits of a PIN -> state, used when the lookup service is unavailable.
# The longest match wins. A few PINs near state borders differ, so the result
# is only ever a suggestion the customer can change.
PIN_PREFIXES = {
    "Delhi": "11", "Haryana": "12 13", "Punjab": "14 15", "Chandigarh": "160",
    "Himachal Pradesh": "17", "Jammu and Kashmir": "18 19", "Ladakh": "194",
    "Uttar Pradesh": "20 21 22 23 24 25 26 27 28", "Uttarakhand": "246 248 249 263",
    "Rajasthan": "30 31 32 33 34", "Gujarat": "36 37 38 39",
    "Maharashtra": "40 41 42 43 44", "Goa": "403", "Madhya Pradesh": "45 46 47 48",
    "Chhattisgarh": "49", "Telangana": "50", "Andhra Pradesh": "51 52 53",
    "Karnataka": "56 57 58 59", "Tamil Nadu": "60 61 62 63 64", "Puducherry": "605",
    "Kerala": "67 68 69", "West Bengal": "70 71 72 73 74", "Sikkim": "737",
    "Andaman and Nicobar Islands": "744", "Odisha": "75 76 77", "Assam": "78",
    "Arunachal Pradesh": "790 791 792", "Meghalaya": "793 794", "Manipur": "795",
    "Mizoram": "796", "Nagaland": "797 798", "Tripura": "799", "Bihar": "80 81 84 85",
    "Jharkhand": "814 815 816 82 83",
}
_STATE_BY_PREFIX = {p: state for state, group in PIN_PREFIXES.items() for p in group.split()}

PINCODE_API = "https://api.postalpincode.in/pincode/"
_cache = {}


def is_valid_pincode(pincode: str) -> bool:
    """Six ASCII digits, never starting with 0."""
    return bool(re.fullmatch(r"[1-9][0-9]{5}", pincode))


def normalize_mobile(phone: str):
    """Returns a 10-digit Indian mobile number, or None if it isn't one."""
    digits = re.sub(r"[\s()-]", "", phone)
    match = re.fullmatch(r"(?:\+?91|0)?([6-9][0-9]{9})", digits)
    return match.group(1) if match else None


def _match_state(name: str):
    key = " ".join(name.lower().replace("&", "and").split())
    by_name = {state.lower(): state for state in STATES}
    return by_name.get(key) or STATE_ALIASES.get(key)


def lookup_pincode(pincode: str):
    """
    Returns {"city", "state", "areas", "source"} for a valid PIN code, or None if
    India Post has no such PIN. If the service can't be reached, only the state is
    filled in and source is "estimate".
    """
    if pincode in _cache:
        return _cache[pincode]

    guess = _STATE_BY_PREFIX.get(pincode[:3]) or _STATE_BY_PREFIX.get(pincode[:2])
    try:
        request = urllib.request.Request(PINCODE_API + pincode, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=5) as response:
            reply = json.load(response)[0]
        offices = reply.get("PostOffice") or []
        if not offices and reply.get("Status") != "Error":
            raise ValueError("unexpected reply")
        result = {
            "city": offices[0]["District"].strip(),
            "state": _match_state(offices[0]["State"]) or guess,
            "areas": sorted({office["Name"].strip() for office in offices}),
            "source": "india-post",
        } if offices else None
    except (OSError, ValueError, KeyError, IndexError, TypeError, AttributeError):
        return {"city": None, "state": guess, "areas": [], "source": "estimate"}

    if len(_cache) >= 5000:
        _cache.clear()
    _cache[pincode] = result
    return result
