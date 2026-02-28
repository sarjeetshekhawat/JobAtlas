"""
scraper.py — Multi-source job scraper for JobAtlas.

Fetches remote/tech job listings from multiple free APIs:
  1. RemoteOK (https://remoteok.com/api)
  2. Arbeitnow (https://www.arbeitnow.com/api/job-board-api)

Handles pagination, retries, timeouts, and returns structured data.
"""

import logging
import time
from typing import Any

import requests

from config import HEADERS, MAX_RETRIES, REQUEST_TIMEOUT, SCRAPE_BASE_URL

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def scrape_jobs(max_pages: int = 1) -> list[dict[str, Any]]:
    """
    Scrape job listings from ALL configured sources.

    Args:
        max_pages: Number of pages to scrape per source.

    Returns:
        A merged list of dicts from all sources.
    """
    all_jobs: list[dict[str, Any]] = []

    # ── Source 1: RemoteOK ────────────────────────────────────────────────
    logger.info("=== Source: RemoteOK ===")
    remoteok_jobs = _scrape_remoteok(max_pages)
    logger.info("RemoteOK: %d jobs", len(remoteok_jobs))
    all_jobs.extend(remoteok_jobs)

    # ── Source 2: Arbeitnow ───────────────────────────────────────────────
    logger.info("=== Source: Arbeitnow ===")
    arbeitnow_jobs = _scrape_arbeitnow(max_pages)
    logger.info("Arbeitnow: %d jobs", len(arbeitnow_jobs))
    all_jobs.extend(arbeitnow_jobs)

    logger.info("Total jobs scraped from all sources: %d", len(all_jobs))
    return all_jobs


# ---------------------------------------------------------------------------
# RemoteOK scraper
# ---------------------------------------------------------------------------

def _scrape_remoteok(max_pages: int) -> list[dict[str, Any]]:
    """Scrape RemoteOK API."""
    all_jobs: list[dict[str, Any]] = []

    for page in range(1, max_pages + 1):
        logger.info("RemoteOK — page %d / %d …", page, max_pages)
        raw = _fetch_json(
            SCRAPE_BASE_URL,
            params={"offset": (page - 1) * 50} if page > 1 else {},
        )
        if raw is None:
            break

        # RemoteOK returns a list where the first element is metadata
        if isinstance(raw, list) and len(raw) > 1:
            raw = raw[1:]
        elif not isinstance(raw, list):
            raw = []

        jobs = _parse_remoteok(raw)
        if not jobs:
            logger.info("RemoteOK — no new jobs on page %d, stopping.", page)
            break

        all_jobs.extend(jobs)
        if page < max_pages:
            time.sleep(2)

    return all_jobs


def _parse_remoteok(raw_jobs: list[dict]) -> list[dict[str, Any]]:
    """Parse RemoteOK API response into our standard format."""
    parsed: list[dict[str, Any]] = []

    for job in raw_jobs:
        if not isinstance(job, dict):
            continue

        title = job.get("position", "").strip()
        company = job.get("company", "").strip()
        location = job.get("location", "Remote").strip() or "Remote"
        slug = job.get("slug", "") or job.get("url", "")
        job_link = f"https://remoteok.com/remote-jobs/{slug}" if slug else ""

        raw_tags = job.get("tags", [])
        tags = [t.strip().lower() for t in raw_tags if isinstance(t, str) and t.strip()] if isinstance(raw_tags, list) else []

        date_str = str(job.get("date", "")).strip()
        salary_min = job.get("salary_min")
        salary_max = job.get("salary_max")

        if not title:
            continue

        parsed.append({
            "title": title,
            "company": company,
            "location": location,
            "job_link": job_link,
            "tags": tags,
            "date": date_str,
            "salary_min": int(salary_min) if salary_min else None,
            "salary_max": int(salary_max) if salary_max else None,
        })

    return parsed


# ---------------------------------------------------------------------------
# Arbeitnow scraper
# ---------------------------------------------------------------------------

ARBEITNOW_API = "https://www.arbeitnow.com/api/job-board-api"

def _scrape_arbeitnow(max_pages: int) -> list[dict[str, Any]]:
    """Scrape Arbeitnow public API (paginated with ?page=N)."""
    all_jobs: list[dict[str, Any]] = []
    seen_links: set[str] = set()  # track duplicates across pages

    for page in range(1, max_pages + 1):
        logger.info("Arbeitnow — page %d / %d …", page, max_pages)
        raw = _fetch_json(ARBEITNOW_API, params={"page": page})

        if raw is None or not isinstance(raw, dict):
            break

        data = raw.get("data", [])
        if not data:
            logger.info("Arbeitnow — no more data on page %d, stopping.", page)
            break

        jobs = _parse_arbeitnow(data, seen_links)
        all_jobs.extend(jobs)
        logger.info("Arbeitnow — page %d yielded %d job(s).", page, len(jobs))

        # Check if there are more pages
        links = raw.get("links", {})
        if not links.get("next"):
            logger.info("Arbeitnow — no next page, stopping.")
            break

        if page < max_pages:
            time.sleep(1)

    return all_jobs


import datetime

def _parse_arbeitnow(data: list[dict], seen_links: set) -> list[dict[str, Any]]:
    """Parse Arbeitnow API response into our standard format."""
    parsed: list[dict[str, Any]] = []

    for job in data:
        if not isinstance(job, dict):
            continue

        title = job.get("title", "").strip()
        company = job.get("company_name", "").strip()
        location = job.get("location", "Remote").strip() or "Remote"
        job_link = job.get("url", "").strip()

        # Extract tags from the 'tags' field
        raw_tags = job.get("tags", [])
        tags = [t.strip().lower() for t in raw_tags if isinstance(t, str) and t.strip()] if isinstance(raw_tags, list) else []

        # Arbeitnow created_at is a unix timestamp
        created_at = job.get("created_at")
        date_str = ""
        if isinstance(created_at, (int, float)):
            try:
                date_str = datetime.datetime.fromtimestamp(created_at, tz=datetime.timezone.utc).isoformat()
            except Exception:
                pass

        salary_min = job.get("salary_min")
        salary_max = job.get("salary_max")

        if not title or not job_link:
            continue

        # Deduplicate within the scraping session
        if job_link in seen_links:
            continue
        seen_links.add(job_link)

        parsed.append({
            "title": title,
            "company": company,
            "location": location,
            "job_link": job_link,
            "tags": tags,
            "date": date_str,
            "salary_min": int(salary_min) if salary_min else None,
            "salary_max": int(salary_max) if salary_max else None,
        })

    return parsed


# ---------------------------------------------------------------------------
# Shared HTTP helper
# ---------------------------------------------------------------------------

def _fetch_json(url: str, params: dict | None = None) -> Any:
    """
    Fetch JSON from a URL with retries and exponential backoff.
    """
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = requests.get(
                url,
                headers=HEADERS,
                params=params or {},
                timeout=REQUEST_TIMEOUT,
            )
            response.raise_for_status()
            return response.json()

        except requests.exceptions.HTTPError as exc:
            logger.error("HTTP %s (attempt %d/%d): %s",
                         getattr(exc.response, "status_code", "?"), attempt, MAX_RETRIES, exc)
        except requests.exceptions.ConnectionError as exc:
            logger.error("Connection error (attempt %d/%d): %s", attempt, MAX_RETRIES, exc)
        except requests.exceptions.Timeout:
            logger.error("Timeout (attempt %d/%d).", attempt, MAX_RETRIES)
        except requests.exceptions.RequestException as exc:
            logger.error("Request error (attempt %d/%d): %s", attempt, MAX_RETRIES, exc)
        except ValueError as exc:
            logger.error("JSON decode error (attempt %d/%d): %s", attempt, MAX_RETRIES, exc)

        if attempt < MAX_RETRIES:
            wait = 2 ** attempt
            logger.info("Retrying in %ds …", wait)
            time.sleep(wait)

    logger.error("All %d attempts failed for %s", MAX_RETRIES, url)
    return None


# ---------------------------------------------------------------------------
# Quick standalone test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
    results = scrape_jobs(max_pages=3)
    for j in results[:5]:
        print(j)
    print(f"\n→ Total: {len(results)} jobs")
