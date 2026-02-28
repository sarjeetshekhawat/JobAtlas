"""
config.py — Centralized configuration for the Job Pipeline project.

Loads environment variables from .env and exposes constants
used across scraper, cleaner, database, and API modules.
"""

import os
from dotenv import load_dotenv

# ---------------------------------------------------------------------------
# Load .env file (expected at the project root, next to this file)
# ---------------------------------------------------------------------------
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# ---------------------------------------------------------------------------
# MongoDB Atlas
# ---------------------------------------------------------------------------
MONGO_URI: str = os.getenv("MONGO_URI", "")
DB_NAME: str = os.getenv("DB_NAME", "job_pipeline")
COLLECTION_NAME: str = os.getenv("COLLECTION_NAME", "jobs")

# ---------------------------------------------------------------------------
# Scraper settings
# ---------------------------------------------------------------------------
SCRAPE_BASE_URL: str = "https://remoteok.com/api"
REQUEST_TIMEOUT: int = 30  # seconds
MAX_RETRIES: int = 3

HEADERS: dict = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json",
}

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
LOG_FILE: str = os.getenv("LOG_FILE", "pipeline.log")
LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

# ---------------------------------------------------------------------------
# Role → Tag mapping for tech job search
# ---------------------------------------------------------------------------
# Maps user-friendly role names to RemoteOK tag keywords.
# When a user selects a role, we search jobs whose tags contain
# any of these keywords (case-insensitive regex).
ROLE_TAG_MAP: dict[str, list[str]] = {
    "Backend Developer":          ["backend", "python", "node", "java", "golang", "ruby", "django", "flask", "express", "fastapi", "spring", "laravel", "php", "rust"],
    "Frontend Developer":         ["frontend", "front-end", "react", "vue", "angular", "next.js", "nuxt", "svelte", "tailwind", "css", "html", "ui developer"],
    "Full Stack Developer":       ["fullstack", "full-stack", "full stack", "mern", "mean"],
    "DevOps Engineer":            ["devops", "dev-ops", "docker", "kubernetes", "k8s", "ci/cd", "terraform", "ansible", "jenkins", "gitlab ci", "helm", "site reliability", "sre"],
    "Cloud Engineer":             ["cloud", "aws", "gcp", "azure", "infrastructure", "serverless", "lambda", "cloudformation"],
    "Data Engineer":              ["data engineer", "etl", "pipeline", "spark", "airflow", "bigquery", "snowflake", "dbt", "data platform", "data infrastructure"],
    "Machine Learning Engineer":  ["machine learning", "machine-learning", "deep learning", "nlp", "pytorch", "tensorflow", "computer vision", "llm", "generative ai", "ml engineer"],
    "Cybersecurity Engineer":     ["security", "cybersecurity", "infosec", "penetration", "soc", "compliance", "vulnerability", "threat"],
    "Mobile Developer":           ["mobile", "ios", "android", "react native", "flutter", "swift", "kotlin", "mobile app"],
    "Software Engineer":          ["software engineer", "software developer", "swe", "software development"],
}

