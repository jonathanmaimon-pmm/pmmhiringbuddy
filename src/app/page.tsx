import { getJobs, isSampleData, type Job } from "@/lib/jobs";
import JobsBrowser from "@/components/JobsBrowser";

export default async function Home() {
  let jobs: Job[] = [];
  let error: string | null = null;
  try {
    jobs = await getJobs();
  } catch (e) {
    jobs = [];
    error = e instanceof Error ? e.message : "Couldn't load jobs.";
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
          For the product marketing community
        </p>
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Product marketing roles, hand-picked for the community.
        </h1>
        <p className="max-w-2xl text-muted">
          A curated board of open PMM positions. Browse, filter, and apply
          directly — no account needed.
        </p>
      </section>

      {isSampleData() && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Showing sample roles. Set <code>JOBS_SHEET_CSV_URL</code> to your
          published Google Sheet to go live.
        </p>
      )}

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : (
        <JobsBrowser jobs={jobs} />
      )}
    </div>
  );
}
