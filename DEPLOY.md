# Setup & Deploy

Three parts: build the **Form → Sheet** pipeline, **publish the Sheet** as CSV,
then **deploy** the app. No database to provision.

---

## 1. Create the Google Form (job intake)

1. Create a Google Form for hiring managers / headhunters.
2. Add questions whose titles match the recognized columns — the important ones:
   **Title, Company, Location, Remote, Seniority, Employment Type, Industries,
   Skills, Description, Apply URL.** (Industries/Skills: ask submitters to use
   commas.)
3. In the Form, open the **Responses** tab → **Link to Sheets** → create a new
   spreadsheet. Submissions now flow into that Sheet, with a `Timestamp` column
   added automatically.

## 2. Add the hand-selection column

In the linked Sheet, add a column named **Approved**. Set it to `yes` for roles
you want live. (If you omit this column, every submitted row shows — add it to
keep curation control.) This is also where you can paste curated or scraped rows.

## 3. Publish the Sheet as CSV

In the Sheet: **File → Share → Publish to web** → choose the responses sheet/tab
→ format **Comma-separated values (.csv)** → **Publish**. Copy the URL — this is
your `JOBS_SHEET_CSV_URL`.

> Only publish a sheet/tab that's safe to be public — published CSV is readable
> by anyone with the link. Keep any private notes on a separate, unpublished tab.

## 4. Deploy to Vercel

1. Push this repo to GitHub (currently on branch
   `claude/pmm-job-matching-portal-lTpK9`).
2. https://vercel.com → **Add New… → Project** → import the repo. Next.js is
   auto-detected; no special build settings.
3. Add environment variables (Production):

   | Name | Value |
   |------|-------|
   | `JOBS_SHEET_CSV_URL` | the published CSV URL from step 3 |
   | `JOBS_FORM_URL` | your Google Form's public link |

4. Deploy. You'll get a live URL.

The app caches the Sheet for 5 minutes, so newly-approved roles appear within a
few minutes (no redeploy needed).

---

## Local development

```bash
npm install
cp .env.example .env     # leave blank to use bundled sample roles
npm run dev
```

Set the two vars in `.env` to test against your real Sheet locally.
