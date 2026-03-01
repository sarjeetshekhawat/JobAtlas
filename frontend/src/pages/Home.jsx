/**
 * Home — Main page for JobAtlas tech job search engine.
 *
 * Manages state for jobs, filters (role, location, company),
 * pagination, loading, and errors.
 */

import { useState, useEffect, useCallback } from "react";
import { fetchJobs, syncJobs } from "../services/api";
import FilterBar from "../components/FilterBar";
import JobCard from "../components/JobCard";
import Pagination from "../components/Pagination";

const JOBS_PER_PAGE = 12;

export default function Home() {
  // ── State ──────────────────────────────────────────────────────────────
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ 
    role: "", 
    location: "", 
    company: "",
    sort: "latest"
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [syncMessage, setSyncMessage] = useState("");

  const totalPages = Math.ceil(total / JOBS_PER_PAGE);

  // ── Fetch jobs whenever page or filters change ─────────────────────────
  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    let attempt = 0;
    const maxAttempts = 2; // 1 initial request + 1 retry
    let success = false;
    let lastErr = null;

    while (attempt < maxAttempts && !success) {
      try {
        if (attempt > 0) console.log("Retrying job fetch (attempt " + (attempt + 1) + ")...");
        const data = await fetchJobs({
          role: filters.role,
          location: filters.location,
          company: filters.company,
          sort: filters.sort,
          page,
          limit: JOBS_PER_PAGE,
        });
        setJobs(data.jobs || []);
        setTotal(data.total || 0);
        success = true;
      } catch (err) {
        lastErr = err;
        attempt++;
        const isTimeout = err.code === 'ECONNABORTED' || (err.message && err.message.toLowerCase().includes('timeout'));
        // Only retry on timeout
        if (!isTimeout) break;
      }
    }

    if (!success) {
      console.error("Failed to fetch jobs after max attempts:", lastErr);
      let errorMessage = lastErr?.response?.data?.detail || lastErr?.message || "Something went wrong. Please try again.";
      const isTimeout = lastErr?.code === 'ECONNABORTED' || (lastErr?.message && lastErr.message.toLowerCase().includes('timeout'));
      
      if (isTimeout) {
        errorMessage = "Server is waking up, please try again in a few seconds";
      }
      
      setError(errorMessage);
      setJobs([]);
      setTotal(0);
    }
    
    setIsLoading(false);
  }, [page, filters]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // ── Handlers ───────────────────────────────────────────────────────────

  /** Called when the user clicks Search in the FilterBar */
  const handleSearch = ({ role, location, company, sort }) => {
    setFilters({ role, location, company, sort });
    setPage(1);
  };

  /** Called when the user clicks Sync in the FilterBar */
  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage("");
    setError(null);
    try {
      const res = await syncJobs();
      setSyncMessage(res.message);
      if (res.new_jobs > 0) {
        setPage(1); // Reset to first page to see new jobs
        await loadJobs(); // Reload data
      }
    } catch (err) {
      console.error("Failed to sync:", err);
      setError("Failed to sync jobs. Please try again.");
    } finally {
      setIsSyncing(false);
      // Clear success message after 5 seconds
      setTimeout(() => setSyncMessage(""), 5000);
    }
  };

  /** Called when the user clicks Previous / Next */
  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-surface border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="JobAtlas Logo" className="w-8 h-8 object-contain" />
            <h1 className="text-2xl font-bold text-text tracking-tight">
              JobAtlas
            </h1>
          </div>
          <p className="text-sm text-text-muted mt-1">
            Discover remote tech jobs from around the world.
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Sync Status Banner */}
        {syncMessage && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 text-green-700 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium text-sm">{syncMessage}</span>
            </div>
            <button onClick={() => setSyncMessage("")} className="text-green-700/60 hover:text-green-700 transition">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Filter bar */}
        <FilterBar 
          onSearch={handleSearch} 
          onSync={handleSync}
          isLoading={isLoading} 
          isSyncing={isSyncing}
        />

        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-sm text-text-muted mt-4">Loading jobs... (first load may take ~20s)</p>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="bg-error/5 border border-error/20 rounded-2xl p-6 text-center">
            <p className="text-error font-medium">⚠️ {error}</p>
            <button
              onClick={loadJobs}
              className="mt-3 px-4 py-2 text-sm font-medium text-error border border-error/30
                         rounded-lg hover:bg-error/10 transition-all duration-200 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && jobs.length === 0 && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-lg font-medium text-text">No jobs found</p>
            <p className="text-sm text-text-muted mt-1">
              Try adjusting your filters or check back later.
            </p>
          </div>
        )}

        {/* Job cards grid */}
        {!isLoading && !error && jobs.length > 0 && (
          <>
            {/* Results count */}
            <p className="text-sm text-text-muted mb-5">
              Showing{" "}
              <span className="font-semibold text-text">{jobs.length}</span> of{" "}
              <span className="font-semibold text-text">{total.toLocaleString()}</span> jobs
              {filters.role && (
                <span className="ml-1">
                  for <span className="font-semibold text-primary">{filters.role}</span>
                </span>
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <JobCard key={job._id || job.job_link} job={job} />
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalJobs={total}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-12">
        <p className="text-center text-xs text-text-muted">
          JobAtlas &middot; Tech Job Search Engine &middot; Powered by RemoteOK
        </p>
      </footer>
    </div>
  );
}
