"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/actions";

export default function SignInForm({
  defaultRole,
}: {
  defaultRole: "CANDIDATE" | "HIRING";
}) {
  const [state, action, pending] = useActionState(signInAction, {});

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input
          name="name"
          required
          className="w-full rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
          placeholder="Alex Rivera"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input
          name="email"
          type="email"
          required
          className="w-full rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
          placeholder="you@example.com"
        />
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">
          I&apos;m here to…
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <RoleOption
            value="CANDIDATE"
            label="Find a role"
            defaultRole={defaultRole}
          />
          <RoleOption value="HIRING" label="Hire" defaultRole={defaultRole} />
        </div>
      </fieldset>

      {state.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Continue"}
      </button>
      <p className="text-center text-xs text-muted">
        No password needed for this preview — we just remember you by email.
      </p>
    </form>
  );
}

function RoleOption({
  value,
  label,
  defaultRole,
}: {
  value: "CANDIDATE" | "HIRING";
  label: string;
  defaultRole: "CANDIDATE" | "HIRING";
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
      <input
        type="radio"
        name="role"
        value={value}
        defaultChecked={defaultRole === value}
        className="accent-accent"
      />
      {label}
    </label>
  );
}
