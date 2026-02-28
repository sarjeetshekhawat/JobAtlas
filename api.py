"""
api.py — FastAPI REST API for JobAtlas.

Exposes scraped & cleaned remote job listings stored in MongoDB Atlas.
Supports role-based filtering via tag mapping, location/company regex,
and page-based pagination.

Run with:
    uvicorn api:app --reload
"""

import logging
import re
from contextlib import asynccontextmanager
from typing import Any

from bson import ObjectId
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo.collection import Collection

from config import COLLECTION_NAME, DB_NAME, ROLE_TAG_MAP
from database import get_client, close_connection

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Lifespan — manage DB connection lifecycle
# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(
    title="JobAtlas API",
    description="Tech job search engine powered by RemoteOK + Arbeitnow.",
    version="2.0.0",
)

# Allow the React frontend (Vite dev server) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_jobs_collection() -> Collection:
    """Return the jobs collection from the active client."""
    return get_client()[DB_NAME][COLLECTION_NAME]

import math

def _clean_nan(value: Any) -> Any:
    """Recursively clean float NaN values from dictionaries and lists to make them JSON compliant."""
    if isinstance(value, float) and math.isnan(value):
        return None
    if isinstance(value, dict):
        return {k: _clean_nan(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_clean_nan(v) for v in value]
    return value


def _serialize(doc: dict) -> dict[str, Any]:
    """Convert MongoDB document to JSON-serializable dict."""
    doc["_id"] = str(doc["_id"])
    return _clean_nan(doc)


# ---------------------------------------------------------------------------
# Role → tag query builder
# ---------------------------------------------------------------------------

def _build_role_query(role: str) -> dict[str, Any]:
    """
    Build a MongoDB query that matches jobs by role.

    Searches BOTH the `tags` array AND the `title` field using $or.
    Uses ROLE_TAG_MAP to map role names to specific keywords.
    Each keyword is escaped to avoid regex injection.
    """
    tag_keywords = ROLE_TAG_MAP.get(role, [role.lower()])
    # Escape special regex chars in keywords
    escaped = [re.escape(kw) for kw in tag_keywords]
    regex_pattern = "|".join(escaped)

    return {
        "$or": [
            {"tags": {"$elemMatch": {"$regex": regex_pattern, "$options": "i"}}},
            {"title": {"$regex": regex_pattern, "$options": "i"}},
        ]
    }


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/", tags=["Health"])
async def health_check():
    """Simple health check endpoint."""
    return {"status": "ok", "service": "JobAtlas API", "version": "2.0.0"}


@app.get("/jobs", tags=["Jobs"])
async def list_jobs(
    role: str | None = Query(None, description="Tech role to filter by (e.g. 'Backend Developer')"),
    location: str | None = Query(None, description="Filter by location (case-insensitive partial match)"),
    company: str | None = Query(None, description="Filter by company (case-insensitive partial match)"),
    sort: str | None = Query("latest", description="Sort order: 'latest', 'oldest'"),
    page: int = Query(1, ge=1, description="Page number (1-indexed)"),
    limit: int = Query(10, ge=1, le=100, description="Results per page"),
):
    """
    Search tech job listings with optional filters.
    """
    collection = _get_jobs_collection()

    # Build MongoDB query from filters
    query: dict[str, Any] = {}

    if role:
        query.update(_build_role_query(role))
    if location:
        query["location"] = {"$regex": re.escape(location), "$options": "i"}
    if company:
        query["company"] = {"$regex": re.escape(company), "$options": "i"}

    # Determine sort order
    sort_query = []
    if sort == "latest":
        sort_query = [("date", -1), ("_id", -1)]
    elif sort == "oldest":
        sort_query = [("date", 1), ("_id", 1)]
    else:
        sort_query = [("date", -1), ("_id", -1)]

    # Pagination
    skip = (page - 1) * limit
    total = collection.count_documents(query)
    
    cursor = collection.find(query).sort(sort_query).skip(skip).limit(limit)
    jobs = [_serialize(doc) for doc in cursor]

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "jobs": jobs,
    }


@app.post("/sync", tags=["Jobs"])
def sync_jobs():
    """
    Trigger a scrape of the newest job pages to get realtime updates.
    Returns the number of new jobs added to the database.
    """
    from main import run_pipeline
    logger.info("API triggered sync_jobs")
    try:
        new_count = run_pipeline(max_pages=2) # Only scrape newest 2 pages for speed
        return {"new_jobs": new_count, "message": f"Successfully synced {new_count} new jobs."}
    except Exception as exc:
        logger.error("Sync failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to sync jobs.")


@app.get("/roles", tags=["Roles"])
async def list_roles():
    """Return all available tech roles for the role filter dropdown."""
    return {"roles": list(ROLE_TAG_MAP.keys())}


@app.get("/jobs/{job_id}", tags=["Jobs"])
async def get_job(job_id: str):
    """Retrieve a single job by its MongoDB ObjectId."""
    collection = _get_jobs_collection()

    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID format.")

    doc = collection.find_one({"_id": ObjectId(job_id)})
    if doc is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    return _serialize(doc)
