// Greenhouse public Job Board API client.
//
// Companies opt in to having their roles served from this unauthenticated,
// documented endpoint — there is no API key and no ToS gray area, unlike
// scraping. Docs: https://developers.greenhouse.io/job-board.html
//
//   GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true
//
// The {board_token} is the company's board slug, e.g. the "acme" in
// boards.greenhouse.io/acme.

const BASE = "https://boards-api.greenhouse.io/v1/boards";

export interface NormalizedFeedJob {
  externalId: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean;
  absoluteUrl: string | null;
  updatedAt: string | null;
  rawText: string;
}

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url?: string;
  updated_at?: string;
  location?: { name?: string } | null;
  content?: string; // HTML, HTML-entity-encoded (only with ?content=true)
  company_name?: string;
}

export function isValidBoardToken(token: string): boolean {
  // Greenhouse board slugs are conservative identifiers.
  return /^[a-zA-Z0-9][a-zA-Z0-9-_]{0,99}$/.test(token);
}

export async function fetchGreenhouseBoard(
  boardToken: string,
): Promise<NormalizedFeedJob[]> {
  if (!isValidBoardToken(boardToken)) {
    throw new Error("That doesn't look like a valid Greenhouse board name.");
  }

  const url = `${BASE}/${encodeURIComponent(boardToken)}/jobs?content=true`;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      // Don't cache stale board data.
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Couldn't reach Greenhouse. Check your network egress allows boards-api.greenhouse.io.",
    );
  }

  if (res.status === 404) {
    throw new Error(`No Greenhouse board found for "${boardToken}".`);
  }
  if (!res.ok) {
    throw new Error(`Greenhouse returned ${res.status}. Please try again.`);
  }

  const data = (await res.json()) as { jobs?: GreenhouseJob[] };
  const jobs = data.jobs ?? [];

  return jobs.map((j) => {
    const locationName = j.location?.name?.trim() || null;
    const content = j.content ? htmlToText(decodeEntities(j.content)) : "";
    return {
      externalId: `greenhouse:${boardToken}:${j.id}`,
      title: j.title?.trim() ?? "Untitled role",
      company: j.company_name?.trim() || null,
      location: locationName,
      remote: /remote|anywhere|distributed/i.test(locationName ?? ""),
      absoluteUrl: j.absolute_url ?? null,
      updatedAt: j.updated_at ?? null,
      rawText: [j.title, locationName, "", content].filter(Boolean).join("\n"),
    };
  });
}

// Greenhouse returns content as HTML with the angle brackets entity-encoded
// (e.g. "&lt;p&gt;"). Decode the common entities, then strip tags to plain text.
function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&"); // ampersand last
}

function htmlToText(html: string): string {
  return html
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
