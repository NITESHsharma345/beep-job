"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json
import re

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}


def load(path="data/jobs.json"):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def normalize_city(city):
    c = str(city or "").strip()
    key = c.casefold()
    return CITY_ALIASES.get(key, c.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = str(experience or "").lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(int(n) for n in nums) if nums else None


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job.get("experience"))
    return y is not None and y <= 1


def _text(value):
    return str(value or "").strip().casefold()


def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city)."""
    seen, out = set(), []
    for j in jobs:
        k = (
            _text(j.get("company")),
            _text(j.get("title")),
            normalize_city(j.get("city")).casefold(),
        )
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out


def fresher_feed(jobs):
    return [
        dict(j, city=normalize_city(j["city"]))
        for j in dedupe(jobs)
        if is_fresher(j)
    ]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter jobs, clean cities and duplicates, and return newest first."""
    results = dedupe(jobs)
    if fresher_only:
        results = [j for j in results if is_fresher(j)]

    if city:
        wanted = normalize_city(city).casefold()
        results = [
            j for j in results
            if normalize_city(j.get("city")).casefold() == wanted
        ]

    if role_contains:
        wanted_role = _text(role_contains)
        results = [
            j for j in results
            if wanted_role in _text(j.get("title"))
        ]

    cleaned = [dict(j, city=normalize_city(j.get("city"))) for j in results]
    return sorted(cleaned, key=lambda j: str(j.get("posted_on") or ""), reverse=True)
