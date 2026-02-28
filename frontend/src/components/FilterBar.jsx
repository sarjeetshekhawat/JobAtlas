/**
 * FilterBar — Role dropdown + Location & Company inputs + Search button.
 *
 * Calls `onSearch({ role, location, company })` when the user clicks Search
 * or presses Enter inside an input.
 */

import { useState } from "react";

/** Predefined tech roles matching the backend ROLE_TAG_MAP */
const TECH_ROLES = [
  "Backend Developer",
  "Frontend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Data Engineer",
  "Machine Learning Engineer",
  "Cybersecurity Engineer",
  "Mobile Developer",
  "Software Engineer",
];

export default function FilterBar({ onSearch, onSync, isLoading, isSyncing }) {
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [company, setCompany] = useState("");
  const [sort, setSort] = useState("latest");

  const handleSearch = () => {
    onSearch({ role, location, company, sort });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="bg-surface rounded-2xl shadow-sm border border-border p-5 mb-8">
      {/* Top Row: Search Inputs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg text-text text-sm transition focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">All Roles</option>
          {TECH_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Location…"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg text-text text-sm transition focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <input
          type="text"
          placeholder="Company…"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg text-text text-sm transition focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-hover active:scale-[0.97] transition disabled:opacity-50"
        >
          {isLoading ? "Searching…" : "Search"}
        </button>
      </div>

      {/* Bottom Row: Advanced Filters & Sync */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2 rounded-xl border border-border bg-bg text-text text-sm transition focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <button
          onClick={onSync}
          disabled={isSyncing}
          className="w-full sm:w-auto px-4 py-2 flex items-center justify-center gap-2 border border-primary/30 text-primary bg-primary/5 rounded-xl text-sm font-medium hover:bg-primary/10 transition disabled:opacity-50 active:scale-[0.97]"
        >
          <svg className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isSyncing ? "Syncing..." : "Sync Latest Jobs"}
        </button>
      </div>
    </div>
  );
}
