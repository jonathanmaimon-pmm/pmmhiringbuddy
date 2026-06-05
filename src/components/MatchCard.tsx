"use client";

import { useTransition } from "react";
import { updateMatchStatusAction } from "@/lib/actions";
import { MatchStatus } from "@/generated/prisma/enums";

export interface MatchCardData {
  id: string;
  score: number;
  reasoning: string;
  status: MatchStatus;
  job: {
    title: string | null;
    company: string | null;
    location: string | null;
    remote: boolean;
    seniority: string | null;
    skills: string[];
    summary: string | null;
    sourceUrl: string | null;
  };
}

export default function MatchCard({ match }: { match: MatchCardData }) {
  const [pending, startTransition] = useTransition();

  function setStatus(status: MatchStatus) {
    startTransition(() => updateMatchStatusAction(match.id, status));
  }

  const dismissed = match.status === MatchStatus.DISMISSED;

  return (
    <div
      className={`rounded-xl border border-line bg-card p-5 transition ${
        dismissed ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold">
              {match.job.title ?? "Untitled role"}
            </h3>
            {match.status === MatchStatus.SAVED && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                Saved
              </span>
            )}
          </div>
          <p className="text-sm text-muted">
            {[
              match.job.company,
              match.job.location,
              match.job.remote ? "Remote-friendly" : null,
              match.job.seniority,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <ScoreBadge score={match.score} />
      </div>

      {match.job.summary && (
        <p className="mt-3 text-sm text-foreground/80">{match.job.summary}</p>
      )}

      <div className="mt-3 rounded-lg bg-accent-soft/50 px-3 py-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          Why this fits you
        </p>
        <p className="mt-1 text-sm text-foreground/90">{match.reasoning}</p>
      </div>

      {match.job.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {match.job.skills.slice(0, 8).map((s) => (
            <span
              key={s}
              className="rounded-full border border-line px-2 py-0.5 text-xs text-muted"
            >
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3 text-sm">
        {match.job.sourceUrl && (
          <a
            href={match.job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent hover:underline"
          >
            View listing ↗
          </a>
        )}
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setStatus(MatchStatus.SAVED)}
            disabled={pending}
            className="rounded-md border border-line px-3 py-1.5 hover:bg-background disabled:opacity-60"
          >
            Save
          </button>
          <button
            onClick={() =>
              setStatus(dismissed ? MatchStatus.SEEN : MatchStatus.DISMISSED)
            }
            disabled={pending}
            className="rounded-md border border-line px-3 py-1.5 hover:bg-background disabled:opacity-60"
          >
            {dismissed ? "Undo" : "Dismiss"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 75
      ? "bg-accent text-white"
      : score >= 50
        ? "bg-accent-soft text-accent"
        : "bg-line text-muted";
  return (
    <div
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-sm font-bold ${tone}`}
      title="Fit score"
    >
      {score}
    </div>
  );
}
