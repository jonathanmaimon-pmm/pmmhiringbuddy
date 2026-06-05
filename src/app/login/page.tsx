import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Role } from "@/generated/prisma/client";
import SignInForm from "@/components/SignInForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === Role.CANDIDATE ? "/candidate" : "/hiring");
  }

  const { role } = await searchParams;
  const defaultRole = role === "HIRING" ? "HIRING" : "CANDIDATE";

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-semibold">Welcome</h1>
      <p className="mb-6 text-sm text-muted">
        Sign in to share your profile or post a role.
      </p>
      <div className="rounded-xl border border-line bg-card p-6">
        <SignInForm defaultRole={defaultRole} />
      </div>
    </div>
  );
}
