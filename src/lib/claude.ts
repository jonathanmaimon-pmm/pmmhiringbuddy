import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

// Most capable model — best at reading messy CVs/JDs and reasoning about fit.
const MODEL = "claude-opus-4-8";

export function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function client(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env to enable parsing and matching.",
    );
  }
  // Resolves the key from ANTHROPIC_API_KEY in the environment.
  return new Anthropic();
}

// ---------------------------------------------------------------------------
// Candidate parsing
// ---------------------------------------------------------------------------

const CandidateSchema = z.object({
  headline: z
    .string()
    .nullable()
    .describe("A one-line professional headline, e.g. 'Senior PMM, B2B SaaS'"),
  summary: z
    .string()
    .nullable()
    .describe("A 2-3 sentence neutral summary of the candidate's background"),
  seniority: z
    .enum(["Intern", "Junior", "Mid", "Senior", "Lead", "Director", "VP+"])
    .nullable()
    .describe("Overall career level inferred from the CV"),
  yearsExperience: z
    .number()
    .int()
    .nullable()
    .describe("Total years of relevant professional experience"),
  industries: z
    .array(z.string())
    .describe("Industries the candidate has worked in, e.g. ['Fintech', 'SaaS']"),
  skills: z
    .array(z.string())
    .describe("Key skills and competencies (marketing and adjacent)"),
  roleTitles: z
    .array(z.string())
    .describe("Past and likely target role titles"),
  location: z.string().nullable().describe("Primary location / city if stated"),
  openToRemote: z
    .boolean()
    .describe("Whether the candidate signals openness to remote work"),
});

export type ParsedCandidate = z.infer<typeof CandidateSchema>;

export async function parseCandidate(rawText: string): Promise<ParsedCandidate> {
  const message = await client().messages.parse({
    model: MODEL,
    max_tokens: 4000,
    system:
      "You parse product marketing (PMM) candidate CVs and LinkedIn profiles into structured data. " +
      "Infer seniority and years of experience conservatively from the actual content. " +
      "Only include skills and industries that are genuinely supported by the text.",
    messages: [
      {
        role: "user",
        content: `Parse the following candidate CV / LinkedIn profile:\n\n${rawText}`,
      },
    ],
    output_config: { format: zodOutputFormat(CandidateSchema) },
  });

  if (!message.parsed_output) {
    throw new Error("Could not parse the candidate profile. Please try again.");
  }
  return message.parsed_output;
}

// ---------------------------------------------------------------------------
// Job parsing
// ---------------------------------------------------------------------------

const JobSchema = z.object({
  title: z.string().nullable().describe("The job title"),
  company: z.string().nullable().describe("Hiring company name if stated"),
  location: z.string().nullable().describe("Job location / city"),
  remote: z.boolean().describe("Whether the role is remote-friendly"),
  seniority: z
    .enum(["Intern", "Junior", "Mid", "Senior", "Lead", "Director", "VP+"])
    .nullable()
    .describe("Seniority level the role targets"),
  employmentType: z
    .string()
    .nullable()
    .describe("Employment type, e.g. Full-time, Contract, Part-time"),
  industries: z
    .array(z.string())
    .describe("Industries / domains relevant to the role"),
  skills: z
    .array(z.string())
    .describe("Key skills and requirements for the role"),
  summary: z
    .string()
    .nullable()
    .describe("A 2-3 sentence neutral summary of the role"),
});

export type ParsedJob = z.infer<typeof JobSchema>;

export async function parseJob(
  rawText: string,
  sourceUrl?: string | null,
): Promise<ParsedJob> {
  const message = await client().messages.parse({
    model: MODEL,
    max_tokens: 4000,
    system:
      "You parse product marketing (PMM) job descriptions and listings into structured data. " +
      "Extract only what the listing actually states or strongly implies.",
    messages: [
      {
        role: "user",
        content:
          (sourceUrl ? `Source URL: ${sourceUrl}\n\n` : "") +
          `Parse the following job listing:\n\n${rawText}`,
      },
    ],
    output_config: { format: zodOutputFormat(JobSchema) },
  });

  if (!message.parsed_output) {
    throw new Error("Could not parse the job listing. Please try again.");
  }
  return message.parsed_output;
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

const MatchResultSchema = z.object({
  matches: z.array(
    z.object({
      jobId: z.string().describe("The id of the job being scored"),
      score: z
        .number()
        .int()
        .describe("Fit score from 0 to 100 (100 = ideal fit)"),
      reasoning: z
        .string()
        .describe(
          "A short, candidate-facing explanation of why this role fits them",
        ),
    }),
  ),
});

export type MatchResult = z.infer<typeof MatchResultSchema>["matches"][number];

// Compact shape we send to the model — keep the payload focused.
export interface CandidateForMatch {
  headline: string | null;
  summary: string | null;
  seniority: string | null;
  yearsExperience: number | null;
  industries: string[];
  skills: string[];
  roleTitles: string[];
  location: string | null;
  openToRemote: boolean;
}

export interface JobForMatch {
  id: string;
  title: string | null;
  company: string | null;
  location: string | null;
  remote: boolean;
  seniority: string | null;
  industries: string[];
  skills: string[];
  summary: string | null;
}

export async function matchCandidate(
  candidate: CandidateForMatch,
  jobs: JobForMatch[],
): Promise<MatchResult[]> {
  if (jobs.length === 0) return [];

  const message = await client().messages.parse({
    model: MODEL,
    max_tokens: 8000,
    thinking: { type: "adaptive" },
    system:
      "You are a matching engine for a product marketing (PMM) community job board. " +
      "Given a candidate profile and a list of open roles, score how well each role fits " +
      "the candidate on a 0-100 scale and write a short, encouraging, candidate-facing " +
      "explanation of the fit. Weigh seniority alignment, industry overlap, skill overlap, " +
      "role-title relevance, and location/remote compatibility. Be honest: weak matches " +
      "should score low. Return a result for every job id provided.",
    messages: [
      {
        role: "user",
        content:
          `CANDIDATE PROFILE:\n${JSON.stringify(candidate, null, 2)}\n\n` +
          `OPEN ROLES:\n${JSON.stringify(jobs, null, 2)}\n\n` +
          "Score every role for this candidate.",
      },
    ],
    output_config: { format: zodOutputFormat(MatchResultSchema) },
  });

  if (!message.parsed_output) {
    throw new Error("Matching failed. Please try again.");
  }
  // Guard against hallucinated job ids.
  const validIds = new Set(jobs.map((j) => j.id));
  return message.parsed_output.matches.filter((m) => validIds.has(m.jobId));
}
