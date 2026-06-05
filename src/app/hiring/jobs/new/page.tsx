import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Role } from "@/generated/prisma/client";
import JobForm from "@/components/JobForm";

export default async function NewJobPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?role=HIRING");
  if (user.role !== Role.HIRING) redirect("/candidate");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-semibold">Post a role</h1>
      <p className="mb-6 text-sm text-muted">
        Paste a job description or listing. We&apos;ll parse it into structured
        requirements — title, seniority, industries, and skills — so it can be
        matched to candidates.
      </p>
      <div className="rounded-xl border border-line bg-card p-6">
        <JobForm />
      </div>
    </div>
  );
}
