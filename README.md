# PMM Hiring Buddy

A job-matching portal for a product marketing (PMM) community. Candidates share
their CV or LinkedIn profile; hiring managers and headhunters post roles; Claude
parses both into structured data and scores the matches, giving each candidate a
curated feed of roles with a short "why this fits you" explanation.

This is the **MVP vertical slice**: candidate intake + parsing → manual job
posting → AI matching → candidate feed.

## Stack

- **Next.js 16** (App Router, TypeScript, server actions)
- **PostgreSQL** via **Prisma 7** (driver adapter)
- **Claude** (`claude-opus-4-8`) via `@anthropic-ai/sdk` — structured outputs for
  parsing, adaptive thinking for matching
- **Tailwind CSS v4**

## Getting started

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env
#    - set DATABASE_URL to your Postgres
#    - set ANTHROPIC_API_KEY (required for parsing/matching)

# 3. Set up the database
npm run db:migrate     # apply schema
npm run db:seed        # optional: demo users + roles

# 4. Run
npm run dev            # http://localhost:3000
```

> Locally, `DIRECT_DATABASE_URL` can be omitted (it falls back to
> `DATABASE_URL`). It matters only for serverless deploys with a pooled URL.

## Deploying

See **[DEPLOY.md](./DEPLOY.md)** for a step-by-step Vercel + Neon (managed
Postgres) deploy — migrations run automatically on each deploy via the
`vercel-build` script.

### Demo accounts (after seeding)

Sign in with either email (no password in this preview):

- `alex@example.com` — a candidate with a parsed profile. Click **Find my
  matches** to score the seeded roles (requires `ANTHROPIC_API_KEY`).
- `dana@example.com` — a hiring manager with several posted roles.

## How it works

| Area | Where |
|------|-------|
| Data model | `prisma/schema.prisma` — `User`, `CandidateProfile`, `Job`, `Match` |
| Claude parsing & matching | `src/lib/claude.ts` |
| Server actions (mutations) | `src/lib/actions.ts` |
| Session (cookie-based MVP auth) | `src/lib/auth.ts` |
| Candidate portal | `src/app/candidate/*` |
| Hiring portal | `src/app/hiring/*` |

## What's intentionally deferred

- **Real authentication** — the current session is a simple email cookie with no
  password. Replace with magic links / OAuth before any real use.
- **PDF / direct LinkedIn import** — v1 takes pasted text or a `.txt` upload. The
  parser is model-driven, so PDF (via Claude document blocks) and a LinkedIn
  import plug into the same `parseCandidate` pipeline.
- **Forwarded-email job ingest** — the data model has a `JobSource.EMAIL` value;
  wiring a mail-provider webhook into `parseJob` is the planned phase-2 source.
- **No LinkedIn scraping** — deliberately avoided (Terms-of-Service, anti-bot,
  and legal risk). Compliant board/API feeds (`JobSource.FEED`) are the future
  aggregation path.
- **Direct candidate ↔ hiring-manager messaging** — a later feature.

## Notes on matching

Matching runs in `generateMatchesAction`: it takes the candidate's structured
profile plus the open roles and asks Claude to score each 0–100 with a short
rationale, then upserts `Match` rows. For larger job volumes, add a cheap
pre-filter (location/seniority/industry) before the model call.
