/**
 * Pagination — Previous / Next with total jobs count.
 *
 * Props:
 *   currentPage  — 1-indexed page number
 *   totalPages   — total pages available
 *   totalJobs    — total number of jobs matching the query
 *   onPageChange — called with the new page number
 */

export default function Pagination({ currentPage, totalPages, totalJobs, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-4 mt-10">
      {/* Previous */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="px-5 py-2 text-sm font-medium rounded-xl border border-border
                   bg-surface text-text
                   hover:bg-bg hover:border-primary/30
                   disabled:opacity-40 disabled:cursor-not-allowed
                   transition-all duration-200 cursor-pointer"
      >
        ← Previous
      </button>

      {/* Page info + total count */}
      <div className="text-center">
        <span className="text-sm text-text-muted tabular-nums">
          Page <span className="font-semibold text-text">{currentPage}</span> of{" "}
          <span className="font-semibold text-text">{totalPages}</span>
        </span>
        <p className="text-xs text-text-muted mt-0.5">
          {totalJobs.toLocaleString()} job{totalJobs !== 1 ? "s" : ""} found
        </p>
      </div>

      {/* Next */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="px-5 py-2 text-sm font-medium rounded-xl border border-border
                   bg-surface text-text
                   hover:bg-bg hover:border-primary/30
                   disabled:opacity-40 disabled:cursor-not-allowed
                   transition-all duration-200 cursor-pointer"
      >
        Next →
      </button>
    </div>
  );
}
