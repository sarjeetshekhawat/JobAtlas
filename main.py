"""
main.py — Pipeline runner for the Job Pipeline project.

Orchestrates the full workflow:  scrape → clean → store
Configures logging to both console and file.
"""

import logging
import sys
import time

from config import LOG_FILE, LOG_LEVEL
from scraper import scrape_jobs
from cleaner import clean_jobs
from database import insert_jobs, close_connection


# ---------------------------------------------------------------------------
# Logging setup
# ---------------------------------------------------------------------------

def setup_logging() -> None:
    """Configure root logger to write to both console and a log file."""
    log_format = "%(asctime)s  %(levelname)-8s  %(name)-18s  %(message)s"
    date_format = "%Y-%m-%d %H:%M:%S"

    root_logger = logging.getLogger()
    root_logger.setLevel(getattr(logging, LOG_LEVEL.upper(), logging.INFO))

    # Console handler
    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(logging.Formatter(log_format, datefmt=date_format))
    root_logger.addHandler(console)

    # File handler
    file_handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
    file_handler.setFormatter(logging.Formatter(log_format, datefmt=date_format))
    root_logger.addHandler(file_handler)


logger = logging.getLogger("pipeline")


# ---------------------------------------------------------------------------
# Pipeline
# ---------------------------------------------------------------------------

def run_pipeline(max_pages: int = 2) -> int:
    """
    Execute the full scrape → clean → store pipeline.

    Args:
        max_pages: Number of pages to scrape from RemoteOK.
        
    Returns:
        Number of new jobs inserted into the database.
    """
    start = time.time()

    logger.info("=" * 60)
    logger.info("JOB PIPELINE — START")
    logger.info("=" * 60)

    # ── Step 1: Scrape ───────────────────────────────────────────────────
    logger.info("Step 1/3 — Scraping job listings …")
    raw_jobs = scrape_jobs(max_pages=max_pages)
    logger.info("Scraped %d raw job(s).", len(raw_jobs))

    if not raw_jobs:
        logger.warning("No jobs scraped. Pipeline finished early.")
        return 0

    # ── Step 2: Clean ────────────────────────────────────────────────────
    logger.info("Step 2/3 — Cleaning data …")
    cleaned_jobs = clean_jobs(raw_jobs)
    logger.info("Cleaned data: %d record(s) ready for insert.", len(cleaned_jobs))

    if not cleaned_jobs:
        logger.warning("All records were invalid after cleaning. Nothing to store.")
        return 0

    # ── Step 3: Store ────────────────────────────────────────────────────
    logger.info("Step 3/3 — Storing in MongoDB Atlas …")
    new_count = insert_jobs(cleaned_jobs)
    logger.info("Inserted %d new record(s).", new_count)

    # ── Summary ──────────────────────────────────────────────────────────
    elapsed = time.time() - start
    logger.info("-" * 60)
    logger.info("PIPELINE SUMMARY")
    logger.info("  Scraped  : %d", len(raw_jobs))
    logger.info("  Cleaned  : %d", len(cleaned_jobs))
    logger.info("  Inserted : %d", new_count)
    logger.info("  Duration : %.2fs", elapsed)
    logger.info("=" * 60)
    logger.info("JOB PIPELINE — DONE")
    logger.info("=" * 60)
    
    return new_count


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    setup_logging()

    try:
        run_pipeline(max_pages=20)
    except KeyboardInterrupt:
        logger.info("Pipeline interrupted by user.")
    except Exception as exc:
        logger.exception("Pipeline failed with error: %s", exc)
        sys.exit(1)
    finally:
        close_connection()
