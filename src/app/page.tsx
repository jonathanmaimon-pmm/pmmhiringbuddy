import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { isClaudeConfigured } from "@/lib/claude";
import { Role } from "@/generated/prisma/client";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
          For the product marketing community
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
          The right PMM role, matched to your actual experience.
        </h1>
        <p className="max-w-2xl text-lg text-muted">
          Layoffs and AI are reshaping product marketing. This is the
          community&apos;s space to connect people to work — candidates share
          their profile, hiring managers post roles, and we surface the matches
          that genuinely fit.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          {user ? (
            <Link
              href={user.role === Role.CANDIDATE ? "/candidate" : "/hiring"}
              className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
            >
              Go to your dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login?role=CANDIDATE"
                className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
              >
                I&apos;m looking for a role
              </Link>
              <Link
                href="/login?role=HIRING"
                className="rounded-lg border border-line bg-card px-5 py-2.5 font-medium hover:bg-background"
              >
                I&apos;m hiring
              </Link>
            </>
          )}
        </div>

        {!isClaudeConfigured() && (
          <p className="max-w-2xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Heads up: <code>ANTHROPIC_API_KEY</code> isn&apos;t set yet, so CV/JD
            parsing and matching won&apos;t run. Add it to <code>.env</code> to
            enable the AI features.
          </p>
        )}
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <Step
          n={1}
          title="Share your profile"
          body="Paste your CV or LinkedIn text. We parse it into your seniority, industries, and skills — no forms to fill in."
        />
        <Step
          n={2}
          title="Roles come in"
          body="Hiring managers and headhunters post openings directly. Each listing is parsed into structured requirements."
        />
        <Step
          n={3}
          title="Get matched"
          body="You get a curated feed of roles scored to your profile, each with a short note on why it fits."
        />
      </section>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-xl border border-line bg-card p-5">
      <div className="mb-3 grid h-8 w-8 place-items-center rounded-full bg-accent-soft font-serif font-semibold text-accent">
        {n}
      </div>
      <h3 className="mb-1 text-lg font-semibold">{title}</h3>
      <p className="text-sm text-muted">{body}</p>
    </div>
  );
}
