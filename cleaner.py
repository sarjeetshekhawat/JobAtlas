"""
cleaner.py — Data cleaning layer for the Job Pipeline.

Uses pandas to deduplicate, normalize, validate, and sanitize
scraped job listings before they reach the database.
"""

import logging
import re
from typing import Any

import pandas as pd

logger = logging.getLogger(__name__)

# Fields that every record MUST have (non-empty)
REQUIRED_FIELDS: list[str] = ["title", "company", "location", "job_link"]


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def clean_jobs(raw_jobs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Clean and validate a list of raw job dicts.

    Steps performed:
        1. Load into a DataFrame
        2. Drop exact-duplicate rows
        3. Strip whitespace from all string columns
        4. Normalize text (lowercase title/company/location for consistency)
        5. Fill missing values with sensible defaults
        6. Remove HTML tags from any text field
        7. Validate required fields — drop rows missing any
        8. Return cleaned records as a list of dicts

    Args:
        raw_jobs: List of dicts straight from the scraper.

    Returns:
        Cleaned list of dicts ready for database insertion.
    """
    if not raw_jobs:
        logger.warning("No raw jobs to clean — received an empty list.")
        return []

    df = pd.DataFrame(raw_jobs)
    initial_count = len(df)
    logger.info("Cleaning %d raw records …", initial_count)

    # --- 1. Drop exact duplicates (on hashable columns only) ---------------
    dedup_cols = [c for c in df.columns if c != "tags"]
    df.drop_duplicates(subset=dedup_cols, inplace=True)
    after_dedup = len(df)
    dropped = initial_count - after_dedup
    if dropped:
        logger.info("Dropped %d exact duplicate(s).", dropped)

    # --- 2. Strip whitespace from string columns (skip list columns) ------
    str_cols = [c for c in df.select_dtypes(include="object").columns if c != "tags"]
    df[str_cols] = df[str_cols].apply(lambda col: col.str.strip())

    # --- 3. Remove any residual HTML tags --------------------------------
    df[str_cols] = df[str_cols].apply(lambda col: col.apply(_strip_html))

    # --- 4. Normalize text fields ----------------------------------------
    for col in ("title", "company", "location"):
        if col in df.columns:
            df[col] = df[col].str.title()  # Title Case for readability

    # --- 5. Fill missing / empty values ----------------------------------
    df["location"] = df["location"].replace("", "Remote").fillna("Remote")
    df["company"] = df["company"].replace("", "Unknown").fillna("Unknown")
    df["title"] = df["title"].replace("", pd.NA).fillna(pd.NA)
    df["job_link"] = df["job_link"].replace("", pd.NA).fillna(pd.NA)

    # --- 5a. Ensure new fields exist --------------------------------------
    if "date" not in df.columns:
        df["date"] = ""
    if "salary_min" not in df.columns:
        df["salary_min"] = pd.NA
    if "salary_max" not in df.columns:
        df["salary_max"] = pd.NA

    # --- 5b. Clean tags field ---------------------------------------------
    if "tags" in df.columns:
        df["tags"] = df["tags"].apply(
            lambda t: [tag.strip().lower() for tag in t if isinstance(tag, str) and tag.strip()]
            if isinstance(t, list) else []
        )
    else:
        df["tags"] = [[] for _ in range(len(df))]

    # --- 6. Validate required fields — drop rows missing any -------------
    before_validation = len(df)
    df.dropna(subset=REQUIRED_FIELDS, inplace=True)
    invalid = before_validation - len(df)
    if invalid:
        logger.warning("Dropped %d record(s) missing required fields.", invalid)

    # --- 7. Reset index and convert back to list of dicts ----------------
    df.reset_index(drop=True, inplace=True)
    cleaned = df.to_dict(orient="records")

    logger.info(
        "Cleaning complete: %d → %d records (%d removed).",
        initial_count,
        len(cleaned),
        initial_count - len(cleaned),
    )
    return cleaned


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

_HTML_TAG_RE = re.compile(r"<[^>]+>")


def _strip_html(text: Any) -> Any:
    """Remove HTML tags from a string value; pass through non-strings."""
    if isinstance(text, str):
        return _HTML_TAG_RE.sub("", text).strip()
    return text


# ---------------------------------------------------------------------------
# Quick standalone test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")

    sample = [
        {"title": "  Senior Dev  ", "company": "Acme Corp", "location": " NYC ", "job_link": "https://example.com/1"},
        {"title": "Senior Dev", "company": "Acme Corp", "location": "NYC", "job_link": "https://example.com/1"},
        {"title": "", "company": "", "location": "", "job_link": ""},
        {"title": "<b>Engineer</b>", "company": "Beta Inc.", "location": "Remote", "job_link": "https://example.com/2"},
    ]
    result = clean_jobs(sample)
    for r in result:
        print(r)
    print(f"\n→ Cleaned: {len(result)} records")
