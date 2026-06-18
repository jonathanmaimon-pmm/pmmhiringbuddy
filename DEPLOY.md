# Deploying PMM Hiring Buddy

This deploys the app as a real, shareable URL using **Vercel** (host) +
**Neon** (managed Postgres). Supabase works too — notes inline.

You'll need three things, only some of which require an account:

- A managed Postgres (Neon free tier is plenty to start)
- A Vercel account (free Hobby tier)
- An Anthropic API key — https://console.anthropic.com

---

## 1. Create the database (Neon)

1. Sign up at https://neon.tech and create a project (pick a region close to
   where you'll host Vercel functions).
2. From the dashboard, grab **two** connection strings:
   - **Pooled** connection (host contains `-pooler`) → this is `DATABASE_URL`.
   - **Direct** connection (no `-pooler`) → this is `DIRECT_DATABASE_URL`.

> Supabase: use the **Transaction pooler** URL (port `6543`) for `DATABASE_URL`
> and the **direct** URL (port `5432`) for `DIRECT_DATABASE_URL`.

The app uses the pooled URL at runtime (serverless-friendly) and the direct URL
only for running migrations.

## 2. Push the repo to GitHub

The code is on the branch `claude/pmm-job-matching-portal-lTpK9`. Either merge it
to your default branch or point Vercel at that branch directly.

## 3. Import the project into Vercel

1. https://vercel.com → **Add New… → Project** → import this GitHub repo.
2. Framework preset auto-detects **Next.js**. Leave build settings as-is — the
   repo defines a `vercel-build` script that runs `prisma migrate deploy &&
   next build`, so the schema is applied automatically on every deploy.

## 4. Set environment variables (Vercel → Settings → Environment Variables)

| Name | Value |
|------|-------|
| `DATABASE_URL` | Neon **pooled** connection string |
| `DIRECT_DATABASE_URL` | Neon **direct** connection string |
| `ANTHROPIC_API_KEY` | your Anthropic key |

Add them to **Production** (and Preview if you want preview deploys to work).

## 5. Deploy

Trigger a deploy (push to the branch, or click **Deploy**). The build will:

1. `prisma generate` (via `postinstall`)
2. `prisma migrate deploy` — applies `prisma/migrations` to your Neon DB
3. `next build`

When it finishes you'll have a live URL.

## 6. (Optional) Seed demo data

To load the sample candidate + roles into production, run the seed locally
against your **direct** Neon URL:

```bash
DATABASE_URL="<your DIRECT_DATABASE_URL>" npm run db:seed
```

Then sign in as `alex@example.com` (candidate) or `dana@example.com` (hiring).

## 7. Try the full loop

- **Candidate:** sign in → add your CV/LinkedIn text → **Find my matches**.
- **Hiring:** sign in → **Post a role**, or **Import from a feed** with a real
  Greenhouse board slug (now that the host has outbound network, this works
  live).

---

## Before a real public launch

- **Replace the auth.** The current session is an unauthenticated email cookie —
  fine for a private preview, not for the public. Swap in magic links or OAuth
  (`src/lib/auth.ts` is the single integration point).
- **Move migrations out of the build** if you prefer controlled releases: drop
  the `vercel-build` script and run `npm run db:deploy` as a separate step.
- **Add rate limiting / cost controls** around the Claude calls in
  `src/lib/claude.ts` before opening matching to many users.
