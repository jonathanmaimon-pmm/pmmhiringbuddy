import Link from "next/link";
import type { Job } from "@/lib/jobs";

export default function JobCard({ job }: { job: Job }) {
  const meta = [
    job.company,
    job.location,
    job.remote ? "Remote-friendly" : null,
    job.seniority,
    job.employmentType,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-xl border border-line bg-card p-5 transition hover:border-accent hover:shadow-sm"
    >
      <h3 className="text-lg font-semibold">{job.title}</h3>
      {meta && <p className="mt-0.5 text-sm text-muted">{meta}</p>}

      {job.description && (
        <p className="mt-2 line-clamp-2 text-sm text-foreground/80">
          {job.description}
        </p>
      )}

      {(job.industries.length > 0 || job.skills.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.industries.slice(0, 3).map((t) => (
            <span
              key={`i-${t}`}
              className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent"
            >
              {t}
            </span>
          ))}
          {job.skills.slice(0, 5).map((t) => (
            <span
              key={`s-${t}`}
              className="rounded-full border border-line px-2 py-0.5 text-xs text-muted"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
