"use client";

import { useMemo, useState } from "react";
import type { Job } from "@/lib/jobs";
import JobCard from "@/components/JobCard";

export default function JobsBrowser({ jobs }: { jobs: Job[] }) {
  const [query, setQuery] = useState("");
  const [seniority, setSeniority] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);

  const seniorities = useMemo(
    () =>
      Array.from(
        new Set(jobs.map((j) => j.seniority).filter((s): s is string => !!s)),
      ),
    [jobs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (remoteOnly && !j.remote) return false;
      if (seniority && j.seniority !== seniority) return false;
      if (!q) return true;
      const haystack = [
        j.title,
        j.company,
        j.location,
        j.description,
        ...j.industries,
        ...j.skills,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [jobs, query, seniority, remoteOnly]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, company, skills…"
          className="min-w-56 flex-1 rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
        />
        <select
          value={seniority}
          onChange={(e) => setSeniority(e.target.value)}
          className="rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
        >
          <option value="">All levels</option>
          {seniorities.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
            className="accent-accent"
          />
          Remote only
        </label>
      </div>

      <p className="text-sm text-muted">
        {filtered.length} role{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-card p-8 text-center text-muted">
          No roles match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
