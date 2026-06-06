import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Role } from "@/generated/prisma/client";
import GreenhouseImportForm from "@/components/GreenhouseImportForm";

export default async function ImportPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?role=HIRING");
  if (user.role !== Role.HIRING) redirect("/candidate");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-semibold">Import roles from a feed</h1>
      <p className="mb-6 text-sm text-muted">
        Pull open roles directly from a company&apos;s Greenhouse board. This uses
        Greenhouse&apos;s public, official job-board API — companies opt in to
        being listed, so there&apos;s no scraping and no terms-of-service risk.
        Imported roles join the community feed and are matched to candidates like
        any other.
      </p>
      <div className="rounded-xl border border-line bg-card p-6">
        <GreenhouseImportForm />
      </div>
      <p className="mt-4 text-sm text-muted">
        Looking for your own posted roles?{" "}
        <Link href="/hiring" className="text-accent hover:underline">
          Back to your dashboard
        </Link>
        .
      </p>
    </div>
  );
}
