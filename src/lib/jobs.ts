import { parse } from "csv-parse/sync";
import { createHash } from "node:crypto";
import { sampleJobsCsv } from "@/data/sample-jobs";

// The job board reads directly from a Google Sheet published as CSV
// (File → Share → Publish to web → CSV). The Sheet is fed by a Google Form
// for hiring managers / headhunters, and can also hold hand-curated or
// scraped rows. No API key or auth required for public read-only access.
const SHEET_URL = process.env.JOBS_SHEET_CSV_URL;

// Re-fetch the sheet at most this often (seconds).
const REVALIDATE_SECONDS = 300;

export interface Job {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean;
  seniority: string | null;
  employmentType: string | null;
  industries: string[];
  skills: string[];
  description: string;
  applyUrl: string | null;
  postedAt: string | null;
}

type Row = Record<string, string>;

export function isSampleData(): boolean {
  return !SHEET_URL;
}

export async function getJobs(): Promise<Job[]> {
  const csv = await loadCsv();
  const rows = parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
    bom: true,
  }) as Row[];

  if (rows.length === 0) return [];

  // Build a normalized (lowercased header) lookup per row.
  const headers = Object.keys(rows[0]).map((h) => h.trim().toLowerCase());
  const hasApprovalColumn = headers.some((h) =>
    ["approved", "published", "status", "approve", "visible"].includes(h),
  );

  return rows
    .map(normalizeRow)
    .filter((r) => !hasApprovalColumn || isTruthy(pick(r, APPROVAL_KEYS)))
    .map(toJob)
    .filter((j) => j.title.length > 0);
}

export async function getJobById(id: string): Promise<Job | null> {
  const jobs = await getJobs();
  return jobs.find((j) => j.id === id) ?? null;
}

// ---------------------------------------------------------------------------

async function loadCsv(): Promise<string> {
  if (!SHEET_URL) return sampleJobsCsv;

  const res = await fetch(SHEET_URL, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) {
    throw new Error(
      `Couldn't load the jobs sheet (HTTP ${res.status}). Check JOBS_SHEET_CSV_URL is the published CSV link.`,
    );
  }
  return res.text();
}

function normalizeRow(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[k.trim().toLowerCase()] = (v ?? "").trim();
  }
  return out;
}

const APPROVAL_KEYS = ["approved", "published", "status", "approve", "visible"];

function pick(row: Row, keys: string[]): string {
  for (const k of keys) {
    if (row[k]) return row[k];
  }
  return "";
}

function toJob(row: Row): Job {
  const title = pick(row, ["title", "job title", "role", "position"]);
  const company = pick(row, ["company", "organisation", "organization", "employer"]);
  const location = pick(row, ["location", "city", "where"]);
  const applyUrl = pick(row, ["apply url", "apply", "url", "link", "application link"]);
  const remoteRaw = pick(row, ["remote", "remote?", "is remote"]);

  return {
    id: makeId(applyUrl || `${title}|${company}`),
    title,
    company: company || null,
    location: location || null,
    remote: isTruthy(remoteRaw) || /remote|anywhere|distributed/i.test(location),
    seniority: pick(row, ["seniority", "level", "experience level"]) || null,
    employmentType:
      pick(row, ["employment type", "type", "job type", "contract type"]) || null,
    industries: splitList(pick(row, ["industries", "industry", "domain", "domains"])),
    skills: splitList(pick(row, ["skills", "key skills", "requirements"])),
    description: pick(row, ["description", "about the role", "details", "summary"]),
    applyUrl: applyUrl || null,
    postedAt: pick(row, ["timestamp", "posted", "date", "posted at"]) || null,
  };
}

function splitList(value: string): string[] {
  return value
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function isTruthy(value: string): boolean {
  return ["yes", "y", "true", "x", "approved", "1", "✓", "live"].includes(
    value.trim().toLowerCase(),
  );
}

function makeId(seed: string): string {
  return createHash("sha1").update(seed).digest("hex").slice(0, 10);
}
