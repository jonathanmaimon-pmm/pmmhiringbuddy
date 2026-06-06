"use client";

import { useActionState } from "react";
import { importGreenhouseBoardAction } from "@/lib/actions";

export default function GreenhouseImportForm() {
  const [state, action, pending] = useActionState(
    importGreenhouseBoardAction,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">
          Greenhouse board name
        </label>
        <input
          name="boardToken"
          required
          className="w-full rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
          placeholder="e.g. acme  (from boards.greenhouse.io/acme)"
        />
        <p className="mt-1 text-xs text-muted">
          The slug from a company&apos;s Greenhouse careers URL. We pull up to 25
          open roles per sync, de-duplicating ones already imported.
        </p>
      </div>

      {state.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {state.ok && (
        <p className="rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-sm text-accent">
          Imported {state.imported} new role
          {state.imported === 1 ? "" : "s"}
          {state.skipped ? `, skipped ${state.skipped} already on file` : ""}
          {state.parsed
            ? `. ${state.parsed} parsed and enriched by AI.`
            : ". Add ANTHROPIC_API_KEY to enrich roles with skills & seniority."}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Syncing board…" : "Import roles"}
      </button>
    </form>
  );
}
