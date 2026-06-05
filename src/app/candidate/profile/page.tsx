import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/generated/prisma/client";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?role=CANDIDATE");
  if (user.role !== Role.CANDIDATE) redirect("/hiring");

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId: user.id },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-semibold">Your profile</h1>
      <p className="mb-6 text-sm text-muted">
        Paste your CV or LinkedIn profile text. We&apos;ll parse it into
        structured experience — your seniority, industries, and skills — which
        powers your matches. Nothing is shared publicly.
      </p>
      <div className="rounded-xl border border-line bg-card p-6">
        <ProfileForm initialText={profile?.rawText ?? ""} />
      </div>
    </div>
  );
}
