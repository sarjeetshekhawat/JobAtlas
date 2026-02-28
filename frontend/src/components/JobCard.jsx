/**
 * JobCard — Displays a single job listing with tags as badges.
 *
 * Shows title (bold), company, location, tag badges, and an Apply button.
 */

export default function JobCard({ job }) {
  // Show up to 6 tags to keep cards clean
  const visibleTags = (job.tags || []).slice(0, 6);
  const extraCount = (job.tags || []).length - visibleTags.length;

  return (
    <div
      className="bg-surface rounded-2xl border border-border p-6
                 shadow-sm hover:shadow-md hover:-translate-y-0.5
                 transition-all duration-200 flex flex-col"
    >
      {/* Job title */}
      <h3 className="text-lg font-semibold text-text leading-snug mb-2">
        {job.title}
      </h3>

      {/* Company name */}
      <p className="text-sm text-text-muted mb-1 flex items-center gap-1.5">
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
        </svg>
        {job.company}
      </p>

      {/* Location */}
      <p className="text-sm text-text-muted mb-2 flex items-center gap-1.5">
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
        </svg>
        {job.location}
      </p>

      {/* Date & Salary */}
      <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted mb-3 font-medium">
        {job.date && (
          <span className="flex items-center gap-1.5 bg-bg px-2.5 py-1 rounded-md border border-border">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            {job.date.slice(0, 10)}
          </span>
        )}
        {(job.salary_min || job.salary_max) && (
          <span className="flex items-center gap-1.5 text-green-600 bg-green-500/10 px-2.5 py-1 rounded-md border border-green-500/20">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            {job.salary_min ? `$${job.salary_min.toLocaleString()}` : "—"} - {job.salary_max ? `$${job.salary_max.toLocaleString()}` : "—"}
          </span>
        )}
      </div>

      {/* Tags as badges */}
      {visibleTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-xs font-medium rounded-md
                         bg-primary/8 text-primary border border-primary/15"
            >
              {tag}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="px-2 py-0.5 text-xs text-text-muted rounded-md bg-bg border border-border">
              +{extraCount}
            </span>
          )}
        </div>
      )}

      {/* Spacer to push Apply to bottom */}
      <div className="mt-auto" />

      {/* Apply button */}
      {job.job_link && (
        <a
          href={job.job_link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium
                     text-primary border border-primary/30 rounded-lg
                     hover:bg-primary hover:text-white
                     transition-all duration-200 w-fit"
        >
          Apply
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </a>
      )}
    </div>
  );
}
