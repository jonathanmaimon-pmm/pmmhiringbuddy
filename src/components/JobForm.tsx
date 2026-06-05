"use client";

import { useActionState, useRef, useState } from "react";
import { postJobAction } from "@/lib/actions";

export default function JobForm() {
  const [state, action, pending] = useActionState(postJobAction, {});
  const [text, setText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setText(await file.text());
  }

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">
          Listing URL <span className="text-muted">(optional)</span>
        </label>
        <input
          name="sourceUrl"
          type="url"
          className="w-full rounded-lg border border-line bg-card px-3 py-2 outline-none focus:border-accent"
          placeholder="https://…"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-sm font-medium">Job description</label>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="text-sm text-accent hover:underline"
          >
            Upload a .txt file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,text/plain"
            onChange={onFile}
            className="hidden"
          />
        </div>
        <textarea
          name="rawText"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={16}
          className="w-full rounded-lg border border-line bg-card px-3 py-2 font-mono text-sm outline-none focus:border-accent"
          placeholder="Paste the full job description or listing here…"
        />
      </div>

      {state.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Parsing the role…" : "Post role"}
      </button>
    </form>
  );
}
