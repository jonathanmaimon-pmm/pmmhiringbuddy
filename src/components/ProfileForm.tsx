"use client";

import { useActionState, useRef, useState } from "react";
import { saveCandidateProfileAction } from "@/lib/actions";

export default function ProfileForm({
  initialText = "",
}: {
  initialText?: string;
}) {
  const [state, action, pending] = useActionState(saveCandidateProfileAction, {});
  const [text, setText] = useState(initialText);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    setText(content);
  }

  return (
    <form action={action} className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">
          Paste your CV or LinkedIn profile
        </label>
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
        placeholder="Paste the full text of your CV, or copy your LinkedIn 'About' + experience sections here…"
      />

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
        {pending ? "Parsing your profile…" : "Save & parse profile"}
      </button>
    </form>
  );
}
