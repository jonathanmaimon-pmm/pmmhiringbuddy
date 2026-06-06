import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/generated/prisma/client";

export default async function HiringDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?role=HIRING");
  if (user.role !== Role.HIRING) redirect("/candidate");

  const jobs = await prisma.job.findMany({
    where: { postedById: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { matches: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Your roles</h1>
          <p className="text-sm text-muted">
            Post openings and the community&apos;s candidates get matched to them.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/hiring/import"
            className="rounded-lg border border-line bg-card px-5 py-2.5 font-medium hover:bg-background"
          >
            Import from a feed
          </Link>
          <Link
            href="/hiring/jobs/new"
            className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
          >
            Post a role
          </Link>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-card p-8 text-center text-muted">
          You haven&apos;t posted any roles yet. Paste a job description and
          we&apos;ll structure it for matching.
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-line bg-card p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    {job.title ?? "Untitled role"}
                  </h3>
                  <p className="text-sm text-muted">
                    {[
                      job.company,
                      job.location,
                      job.remote ? "Remote-friendly" : null,
                      job.seniority,
                      job.employmentType,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    job.status === "OPEN"
                      ? "bg-accent-soft text-accent"
                      : "bg-line text-muted"
                  }`}
                >
                  {job.status}
                </span>
              </div>

              {job.summary && (
                <p className="mt-2 text-sm text-foreground/80">{job.summary}</p>
              )}

              {job.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.skills.slice(0, 8).map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-line px-2 py-0.5 text-xs text-muted"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <p className="mt-3 text-xs text-muted">
                {job._count.matches} candidate match
                {job._count.matches === 1 ? "" : "es"} so far
                {job.sourceUrl && (
                  <>
                    {" · "}
                    <a
                      href={job.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline"
                    >
                      original listing ↗
                    </a>
                  </>
                )}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
