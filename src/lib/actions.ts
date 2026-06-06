"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser, signIn, signOut } from "@/lib/auth";
import {
  matchCandidate,
  parseCandidate,
  parseJob,
  isClaudeConfigured,
  type CandidateForMatch,
  type JobForMatch,
} from "@/lib/claude";
import { fetchGreenhouseBoard, isValidBoardToken } from "@/lib/greenhouse";
import { Role, MatchStatus, JobSource } from "@/generated/prisma/client";

// How many roles to pull per board sync — keeps a single import bounded.
const MAX_IMPORT = 25;

type ActionState = { error?: string; ok?: boolean };

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function signInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "");
  const name = String(formData.get("name") ?? "");
  const role = String(formData.get("role") ?? "") as Role;

  if (!email.includes("@") || !name.trim()) {
    return { error: "Please enter your name and a valid email." };
  }
  if (role !== Role.CANDIDATE && role !== Role.HIRING) {
    return { error: "Please choose whether you're a candidate or hiring." };
  }

  await signIn(email, name, role);
  redirect(role === Role.CANDIDATE ? "/candidate" : "/hiring");
}

export async function signOutAction(): Promise<void> {
  await signOut();
  redirect("/");
}

// ---------------------------------------------------------------------------
// Candidate profile
// ---------------------------------------------------------------------------

export async function saveCandidateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first." };
  if (user.role !== Role.CANDIDATE) {
    return { error: "Only candidates can save a profile." };
  }

  const rawText = String(formData.get("rawText") ?? "").trim();
  if (rawText.length < 50) {
    return {
      error: "Please paste a fuller CV or LinkedIn profile (at least a few lines).",
    };
  }

  let parsed;
  try {
    parsed = await parseCandidate(rawText);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Parsing failed." };
  }

  await prisma.candidateProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      rawText,
      headline: parsed.headline,
      summary: parsed.summary,
      seniority: parsed.seniority,
      yearsExperience: parsed.yearsExperience,
      industries: parsed.industries,
      skills: parsed.skills,
      roleTitles: parsed.roleTitles,
      location: parsed.location,
      openToRemote: parsed.openToRemote,
      parsedAt: new Date(),
    },
    update: {
      rawText,
      headline: parsed.headline,
      summary: parsed.summary,
      seniority: parsed.seniority,
      yearsExperience: parsed.yearsExperience,
      industries: parsed.industries,
      skills: parsed.skills,
      roleTitles: parsed.roleTitles,
      location: parsed.location,
      openToRemote: parsed.openToRemote,
      parsedAt: new Date(),
    },
  });

  revalidatePath("/candidate");
  redirect("/candidate");
}

// ---------------------------------------------------------------------------
// Job posting
// ---------------------------------------------------------------------------

export async function postJobAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first." };
  if (user.role !== Role.HIRING) {
    return { error: "Only hiring managers can post jobs." };
  }

  const rawText = String(formData.get("rawText") ?? "").trim();
  const sourceUrl = String(formData.get("sourceUrl") ?? "").trim() || null;
  if (rawText.length < 50) {
    return { error: "Please paste a fuller job description (at least a few lines)." };
  }

  let parsed;
  try {
    parsed = await parseJob(rawText, sourceUrl);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Parsing failed." };
  }

  await prisma.job.create({
    data: {
      postedById: user.id,
      rawText,
      sourceUrl,
      title: parsed.title,
      company: parsed.company,
      location: parsed.location,
      remote: parsed.remote,
      seniority: parsed.seniority,
      employmentType: parsed.employmentType,
      industries: parsed.industries,
      skills: parsed.skills,
      summary: parsed.summary,
      parsedAt: new Date(),
    },
  });

  revalidatePath("/hiring");
  redirect("/hiring");
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

export async function generateMatchesAction(): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first." };

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId: user.id },
  });
  if (!profile || !profile.parsedAt) {
    return { error: "Add and parse your profile before finding matches." };
  }

  const jobs = await prisma.job.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  if (jobs.length === 0) {
    return { error: "No open roles have been posted yet — check back soon." };
  }

  const candidate: CandidateForMatch = {
    headline: profile.headline,
    summary: profile.summary,
    seniority: profile.seniority,
    yearsExperience: profile.yearsExperience,
    industries: profile.industries,
    skills: profile.skills,
    roleTitles: profile.roleTitles,
    location: profile.location,
    openToRemote: profile.openToRemote,
  };

  const jobsForMatch: JobForMatch[] = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    company: j.company,
    location: j.location,
    remote: j.remote,
    seniority: j.seniority,
    industries: j.industries,
    skills: j.skills,
    summary: j.summary,
  }));

  let results;
  try {
    results = await matchCandidate(candidate, jobsForMatch);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Matching failed." };
  }

  await Promise.all(
    results.map((m) =>
      prisma.match.upsert({
        where: {
          candidateId_jobId: { candidateId: profile.id, jobId: m.jobId },
        },
        create: {
          candidateId: profile.id,
          jobId: m.jobId,
          score: clampScore(m.score),
          reasoning: m.reasoning,
        },
        update: {
          score: clampScore(m.score),
          reasoning: m.reasoning,
        },
      }),
    ),
  );

  revalidatePath("/candidate");
  return { ok: true };
}

export async function updateMatchStatusAction(
  matchId: string,
  status: MatchStatus,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  // Ensure the match belongs to the signed-in candidate.
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { candidate: true },
  });
  if (!match || match.candidate.userId !== user.id) return;

  await prisma.match.update({ where: { id: matchId }, data: { status } });
  revalidatePath("/candidate");
}

// ---------------------------------------------------------------------------
// Greenhouse feed import
// ---------------------------------------------------------------------------

type ImportState = ActionState & {
  imported?: number;
  skipped?: number;
  parsed?: number;
};

// Imported feed jobs are owned by a shared system user rather than the person
// who triggered the sync — they aren't that person's "own roles".
async function getOrCreateFeedUser() {
  return prisma.user.upsert({
    where: { email: "community-feed@pmmhiringbuddy.local" },
    update: {},
    create: {
      email: "community-feed@pmmhiringbuddy.local",
      name: "Community Feed",
      role: Role.HIRING,
    },
  });
}

export async function importGreenhouseBoardAction(
  _prev: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in first." };

  const boardToken = String(formData.get("boardToken") ?? "")
    .trim()
    .replace(/^https?:\/\/(boards\.)?greenhouse\.io\//i, "") // tolerate pasted URLs
    .replace(/\/.*$/, "");

  if (!boardToken || !isValidBoardToken(boardToken)) {
    return { error: "Enter a Greenhouse board name, e.g. 'acme'." };
  }

  let feedJobs;
  try {
    feedJobs = await fetchGreenhouseBoard(boardToken);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Import failed." };
  }
  if (feedJobs.length === 0) {
    return { error: `No open roles found on the "${boardToken}" board.` };
  }

  const feedUser = await getOrCreateFeedUser();
  const canParse = isClaudeConfigured();
  const batch = feedJobs.slice(0, MAX_IMPORT);

  let imported = 0;
  let skipped = 0;
  let parsed = 0;

  for (const job of batch) {
    const existing = await prisma.job.findUnique({
      where: { externalId: job.externalId },
      select: { id: true },
    });
    if (existing) {
      skipped++;
      continue;
    }

    // Structured fields straight from the feed.
    let enrichment: Awaited<ReturnType<typeof parseJob>> | null = null;
    if (canParse) {
      try {
        enrichment = await parseJob(job.rawText, job.absoluteUrl);
        parsed++;
      } catch {
        // Fall back to structural-only import if parsing a single role fails.
        enrichment = null;
      }
    }

    await prisma.job.create({
      data: {
        postedById: feedUser.id,
        source: JobSource.FEED,
        sourceUrl: job.absoluteUrl,
        externalId: job.externalId,
        boardToken,
        rawText: job.rawText,
        title: enrichment?.title ?? job.title,
        company: enrichment?.company ?? job.company,
        location: enrichment?.location ?? job.location,
        remote: enrichment?.remote ?? job.remote,
        seniority: enrichment?.seniority ?? null,
        employmentType: enrichment?.employmentType ?? null,
        industries: enrichment?.industries ?? [],
        skills: enrichment?.skills ?? [],
        summary: enrichment?.summary ?? null,
        parsedAt: enrichment ? new Date() : null,
      },
    });
    imported++;
  }

  revalidatePath("/hiring");
  revalidatePath("/candidate");
  return { ok: true, imported, skipped, parsed };
}

function clampScore(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}
