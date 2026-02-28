"""
database.py — MongoDB Atlas integration for the Job Pipeline.

Handles connection management, index creation, and bulk-insert
of cleaned job records with duplicate prevention.
"""

import logging
from typing import Any

from pymongo import MongoClient, IndexModel, ASCENDING
from pymongo.collection import Collection
from pymongo.database import Database
from pymongo.errors import (
    BulkWriteError,
    ConnectionFailure,
    ServerSelectionTimeoutError,
)

from config import COLLECTION_NAME, DB_NAME, MONGO_URI

logger = logging.getLogger(__name__)

# Module-level client cache (singleton pattern)
_client: MongoClient | None = None


# ---------------------------------------------------------------------------
# Connection helpers
# ---------------------------------------------------------------------------

def get_client() -> MongoClient:
    """
    Return a cached MongoClient instance.

    Raises:
        SystemExit: If the connection to MongoDB Atlas cannot be established.
    """
    global _client
    if _client is not None:
        return _client

    if not MONGO_URI:
        logger.critical("MONGO_URI is empty — check your .env file.")
        raise SystemExit("MONGO_URI not configured. Aborting.")

    try:
        _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=10_000)
        # Force a round-trip to verify the connection
        _client.admin.command("ping")
        logger.info("Connected to MongoDB Atlas successfully.")
    except (ConnectionFailure, ServerSelectionTimeoutError) as exc:
        logger.critical("Cannot connect to MongoDB Atlas: %s", exc)
        raise SystemExit(f"MongoDB connection failed: {exc}") from exc

    return _client


def get_database() -> Database:
    """Return the project database."""
    return get_client()[DB_NAME]


def get_collection() -> Collection:
    """Return the jobs collection, creating the unique index if needed."""
    collection = get_database()[COLLECTION_NAME]
    _ensure_indexes(collection)
    return collection


def close_connection() -> None:
    """Close the MongoDB client connection gracefully."""
    global _client
    if _client is not None:
        _client.close()
        _client = None
        logger.info("MongoDB connection closed.")


# ---------------------------------------------------------------------------
# Index management
# ---------------------------------------------------------------------------

def _ensure_indexes(collection: Collection) -> None:
    """
    Create indexes for the jobs collection:
      1. Unique compound index on (title, company, location) — prevents duplicates
      2. Text index on title, company, location, tags — enables text search

    Both calls are idempotent — MongoDB ignores them if the indexes already exist.
    """
    indexes = [
        # Unique compound index to prevent duplicate listings
        IndexModel(
            [("title", ASCENDING), ("company", ASCENDING), ("location", ASCENDING)],
            unique=True,
            name="unique_job_listing",
        ),
    ]
    collection.create_indexes(indexes)

    # Text index (only one allowed per collection — create separately)
    existing = collection.index_information()
    if "text_search" not in existing:
        collection.create_index(
            [("title", "text"), ("company", "text"), ("location", "text"), ("tags", "text")],
            name="text_search",
        )
    logger.debug("Ensured unique + text indexes on jobs collection.")


# ---------------------------------------------------------------------------
# Data insertion
# ---------------------------------------------------------------------------

def insert_jobs(jobs: list[dict[str, Any]]) -> int:
    """
    Bulk-insert cleaned job records into the jobs collection.

    Uses ``ordered=False`` so that duplicates are skipped while the
    remaining documents are still inserted.

    Args:
        jobs: List of cleaned job dicts.

    Returns:
        Number of newly inserted documents.
    """
    if not jobs:
        logger.warning("Nothing to insert — job list is empty.")
        return 0

    collection = get_collection()
    inserted_count = 0

    try:
        result = collection.insert_many(jobs, ordered=False)
        inserted_count = len(result.inserted_ids)
        logger.info("Inserted %d new job(s) into '%s'.", inserted_count, COLLECTION_NAME)

    except BulkWriteError as bwe:
        # Some documents may have been inserted before the duplicate error
        inserted_count = bwe.details.get("nInserted", 0)
        dup_count = len(bwe.details.get("writeErrors", []))
        logger.info(
            "Bulk insert: %d inserted, %d duplicate(s) skipped.",
            inserted_count,
            dup_count,
        )

    except Exception as exc:
        logger.error("Unexpected error during insert: %s", exc)
        raise

    return inserted_count


# ---------------------------------------------------------------------------
# Quick standalone test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")

    # Verify connection and collection
    coll = get_collection()
    print(f"Database : {DB_NAME}")
    print(f"Collection: {COLLECTION_NAME}")
    print(f"Doc count : {coll.count_documents({})}")
    close_connection()
