import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "PMM Jobs — the community board",
  description:
    "A hand-curated board of product marketing roles for the community. Browse open jobs and apply directly.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const formUrl = process.env.JOBS_FORM_URL;

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line bg-card/70 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-sm font-bold text-white">
                P
              </span>
              <span className="font-serif text-lg font-semibold">PMM Jobs</span>
            </Link>

            {formUrl && (
              <a
                href={formUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                Hiring? Post a role
              </a>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">
          {children}
        </main>

        <footer className="border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-5 text-xs text-muted">
            A community job board. Roles are hand-selected — always do your own
            due diligence before applying.
          </div>
        </footer>
      </body>
    </html>
  );
}
