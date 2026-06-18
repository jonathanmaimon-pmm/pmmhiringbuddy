import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobById } from "@/lib/jobs";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) notFound();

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
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/" className="text-sm text-accent hover:underline">
        ← All roles
      </Link>

      <div>
        <h1 className="text-2xl font-semibold">{job.title}</h1>
        {meta && <p className="mt-1 text-muted">{meta}</p>}
        {job.postedAt && (
          <p className="mt-1 text-xs text-muted">Posted {job.postedAt}</p>
        )}
      </div>

      {(job.industries.length > 0 || job.skills.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {job.industries.map((t) => (
            <span
              key={`i-${t}`}
              className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent"
            >
              {t}
            </span>
          ))}
          {job.skills.map((t) => (
            <span
              key={`s-${t}`}
              className="rounded-full border border-line px-2 py-0.5 text-xs text-muted"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {job.description && (
        <div className="whitespace-pre-line leading-relaxed text-foreground/90">
          {job.description}
        </div>
      )}

      {job.applyUrl && (
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
        >
          View &amp; apply ↗
        </a>
      )}
    </div>
  );
}
