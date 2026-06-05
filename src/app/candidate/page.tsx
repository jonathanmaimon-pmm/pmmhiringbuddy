import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/generated/prisma/client";
import FindMatchesButton from "@/components/FindMatchesButton";
import MatchCard, { type MatchCardData } from "@/components/MatchCard";

export default async function CandidateDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?role=CANDIDATE");
  if (user.role !== Role.CANDIDATE) redirect("/hiring");

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId: user.id },
    include: {
      matches: {
        orderBy: { score: "desc" },
        include: { job: true },
      },
    },
  });

  if (!profile || !profile.parsedAt) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h1 className="mb-2 text-2xl font-semibold">Let&apos;s build your profile</h1>
        <p className="mb-6 text-muted">
          Add your CV or LinkedIn profile so we can match you to open roles.
        </p>
        <Link
          href="/candidate/profile"
          className="inline-block rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
        >
          Add my profile
        </Link>
      </div>
    );
  }

  const matches: MatchCardData[] = profile.matches.map((m) => ({
    id: m.id,
    score: m.score,
    reasoning: m.reasoning,
    status: m.status,
    job: {
      title: m.job.title,
      company: m.job.company,
      location: m.job.location,
      remote: m.job.remote,
      seniority: m.job.seniority,
      skills: m.job.skills,
      summary: m.job.summary,
      sourceUrl: m.job.sourceUrl,
    },
  }));

  return (
    <div className="space-y-8">
      <ProfileSummary profile={profile} />

      <div>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Your matches</h2>
            <p className="text-sm text-muted">
              Roles scored against your profile, best fit first.
            </p>
          </div>
          <FindMatchesButton
            label={matches.length ? "Refresh matches" : "Find my matches"}
          />
        </div>

        {matches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-card p-8 text-center text-muted">
            No matches yet. Once roles are posted, hit{" "}
            <span className="font-medium">Find my matches</span> to score them
            against your profile.
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileSummary({
  profile,
}: {
  profile: {
    headline: string | null;
    summary: string | null;
    seniority: string | null;
    yearsExperience: number | null;
    industries: string[];
    skills: string[];
    location: string | null;
    openToRemote: boolean;
  };
}) {
  return (
    <div className="rounded-xl border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">
            {profile.headline ?? "Your profile"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {[
              profile.seniority,
              profile.yearsExperience != null
                ? `${profile.yearsExperience} yrs experience`
                : null,
              profile.location,
              profile.openToRemote ? "Open to remote" : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <Link
          href="/candidate/profile"
          className="rounded-md border border-line px-3 py-1.5 text-sm hover:bg-background"
        >
          Edit
        </Link>
      </div>

      {profile.summary && (
        <p className="mt-3 text-sm text-foreground/80">{profile.summary}</p>
      )}

      {profile.industries.length > 0 && (
        <TagRow label="Industries" tags={profile.industries} />
      )}
      {profile.skills.length > 0 && (
        <TagRow label="Skills" tags={profile.skills} />
      )}
    </div>
  );
}

function TagRow({ label, tags }: { label: string; tags: string[] }) {
  return (
    <div className="mt-3">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <span
            key={t}
            className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
