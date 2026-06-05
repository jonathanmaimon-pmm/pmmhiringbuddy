import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Demo data so the portal is explorable before any real users sign up.
// Jobs are pre-structured (as Claude would parse them) so they appear in the
// hiring dashboard and can be matched against the seeded candidate.

async function main() {
  const hiring = await prisma.user.upsert({
    where: { email: "dana@example.com" },
    update: {},
    create: { email: "dana@example.com", name: "Dana (Hiring)", role: "HIRING" },
  });

  const jobs = [
    {
      title: "Senior Product Marketing Manager",
      company: "Northwind Analytics",
      location: "Tel Aviv",
      remote: true,
      seniority: "Senior",
      employmentType: "Full-time",
      industries: ["SaaS", "Data & Analytics"],
      skills: [
        "Positioning",
        "Messaging",
        "Go-to-market",
        "Sales enablement",
        "Competitive intelligence",
      ],
      summary:
        "Own positioning and GTM for a B2B analytics platform, partnering closely with product and sales.",
    },
    {
      title: "Product Marketing Lead, Fintech",
      company: "Ledgerline",
      location: "Tel Aviv",
      remote: false,
      seniority: "Lead",
      employmentType: "Full-time",
      industries: ["Fintech"],
      skills: [
        "Product launches",
        "Pricing & packaging",
        "Customer research",
        "Storytelling",
      ],
      summary:
        "Lead a small PMM team driving launches and pricing for consumer fintech products.",
    },
    {
      title: "Junior Product Marketing Specialist",
      company: "Bloom Health",
      location: "Haifa",
      remote: true,
      seniority: "Junior",
      employmentType: "Full-time",
      industries: ["Healthtech"],
      skills: ["Content marketing", "Campaigns", "Market research", "Copywriting"],
      summary:
        "Support GTM campaigns and content for a digital health startup. Great first PMM role.",
    },
    {
      title: "Director of Product Marketing",
      company: "Vertex Security",
      location: "Remote (EU hours)",
      remote: true,
      seniority: "Director",
      employmentType: "Full-time",
      industries: ["Cybersecurity", "SaaS"],
      skills: [
        "Category strategy",
        "Team leadership",
        "Analyst relations",
        "Demand generation",
        "Go-to-market",
      ],
      summary:
        "Build and lead the PMM function for a fast-growing cybersecurity vendor.",
    },
  ];

  for (const j of jobs) {
    await prisma.job.create({
      data: {
        postedById: hiring.id,
        source: "MANUAL",
        rawText: `${j.title} at ${j.company}. ${j.summary}`,
        parsedAt: new Date(),
        ...j,
      },
    });
  }

  const candidate = await prisma.user.upsert({
    where: { email: "alex@example.com" },
    update: {},
    create: {
      email: "alex@example.com",
      name: "Alex Rivera",
      role: "CANDIDATE",
    },
  });

  await prisma.candidateProfile.upsert({
    where: { userId: candidate.id },
    update: {},
    create: {
      userId: candidate.id,
      rawText:
        "Product marketer with 6 years in B2B SaaS and data analytics. Led GTM for two major launches, built sales enablement programs, and ran competitive intelligence. Based in Tel Aviv, open to remote.",
      headline: "Senior PMM, B2B SaaS & Analytics",
      summary:
        "Six years driving go-to-market, positioning, and sales enablement for B2B SaaS and analytics products.",
      seniority: "Senior",
      yearsExperience: 6,
      industries: ["SaaS", "Data & Analytics"],
      skills: [
        "Go-to-market",
        "Positioning",
        "Sales enablement",
        "Competitive intelligence",
        "Messaging",
      ],
      roleTitles: ["Product Marketing Manager", "Senior PMM"],
      location: "Tel Aviv",
      openToRemote: true,
      parsedAt: new Date(),
    },
  });

  console.log(
    "Seeded: 1 hiring user (dana@example.com), 4 jobs, 1 candidate (alex@example.com).",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
