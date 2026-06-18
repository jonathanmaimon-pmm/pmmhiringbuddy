# PMM Jobs — community job board

A hand-curated board of product marketing roles for the community. **Hiring
managers and headhunters submit jobs via a Google Form; responses land in a
Google Sheet that acts as the database; the app is a read-only browser for job
seekers.** The same Sheet can also hold curated or scraped rows.

No accounts, no login — seekers just browse and apply.

## How it works

```
Google Form  ──▶  Google Sheet  ──(published as CSV)──▶  Next.js app  ──▶  job seekers
(hiring mgrs)      (the database)                         (read-only UI)
```

- An **Approved** column in the Sheet is the hand-selection control — only rows
  marked `yes` are shown. Remove the column to show everything.
- The app reads the Sheet via its **"Publish to web" CSV** link — no Google API
  key or OAuth needed.

## Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **csv-parse** to read the Sheet
- That's it — no database server, no auth, no backend to run.

## Getting started

```bash
npm install
cp .env.example .env      # both vars optional; blank = bundled sample roles
npm run dev               # http://localhost:3000
```

With no env vars set, the app serves bundled sample roles so you can see it
working immediately.

## Configuration

| Variable | Purpose |
|----------|---------|
| `JOBS_SHEET_CSV_URL` | The Google Sheet published as CSV — the live data source. |
| `JOBS_FORM_URL` | The public Google Form for submitting roles (shown as the header button). |

## Sheet columns

Header matching is case-insensitive and flexible. Recognized columns:

`Timestamp` · `Title` · `Company` · `Location` · `Remote` · `Seniority` ·
`Employment Type` · `Industries` · `Skills` · `Description` · `Apply URL` ·
`Approved`

`Industries` and `Skills` accept comma-separated values. `Remote` and `Approved`
accept yes/true/x. A Google Form linked to the Sheet adds `Timestamp`
automatically; name your form questions to match the columns above (e.g. a
question titled "Apply URL").

See `src/data/sample-jobs.ts` for an example with the exact headers.

## Deploying

See **[DEPLOY.md](./DEPLOY.md)** — set up the Form + Sheet, publish the Sheet as
CSV, and deploy to Vercel with the two env vars. No database to provision.
