/**
 * api.js — Axios service layer for the JobAtlas API.
 *
 * Centralises all HTTP requests so components stay clean.
 */

import axios from "axios";

// Create an Axios instance with the base URL from environment
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

/**
 * Fetch jobs with optional filters and pagination.
 *
 * @param {Object}  params
 * @param {string}  [params.company]    - Filter by company  (partial match)
 * @param {string}  [params.sort]       - Sort order ("latest", "oldest")
 * @param {number}  [params.page=1]     - Page number (1-indexed)
 * @param {number}  [params.limit=12]   - Max records per page
 * @returns {Promise<{jobs: Array, total: number, page: number, limit: number}>}
 */
export async function fetchJobs({ 
  role = "", 
  location = "", 
  company = "", 
  sort = "latest",
  page = 1, 
  limit = 12 
} = {}) {
  const params = { page, limit, sort };

  if (role.trim()) params.role = role.trim();
  if (location.trim()) params.location = location.trim();
  if (company.trim()) params.company = company.trim();

  const response = await api.get("/jobs", { params });
  return response.data;
}

/**
 * Trigger the backend scraper to fetch the latest jobs from APIs
 * and save them to the database.
 * 
 * @returns {Promise<{new_jobs: number, message: string}>}
 */
export async function syncJobs() {
  const response = await api.post("/sync");
  return response.data;
}

export default api;
