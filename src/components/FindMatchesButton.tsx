"use client";

import { useState, useTransition } from "react";
import { generateMatchesAction } from "@/lib/actions";

export default function FindMatchesButton({
  label = "Find my matches",
}: {
  label?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run() {
    setError(null);
    startTransition(async () => {
      const res = await generateMatchesAction();
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-2">
      <button
        onClick={run}
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Scoring open roles…" : label}
      </button>
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
