import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { signOutAction } from "@/lib/actions";
import { Role } from "@/generated/prisma/client";

export const metadata: Metadata = {
  title: "PMM Hiring Buddy",
  description:
    "A job-matching space for the product marketing community — parse your profile, post roles, get matched.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line bg-card/70 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-sm font-bold text-white">
                P
              </span>
              <span className="font-serif text-lg font-semibold">
                PMM Hiring Buddy
              </span>
            </Link>

            <nav className="flex items-center gap-4 text-sm">
              {user ? (
                <>
                  {user.role === Role.CANDIDATE ? (
                    <Link href="/candidate" className="text-muted hover:text-foreground">
                      My matches
                    </Link>
                  ) : (
                    <Link href="/hiring" className="text-muted hover:text-foreground">
                      My roles
                    </Link>
                  )}
                  <span className="hidden text-muted sm:inline">·</span>
                  <span className="hidden text-muted sm:inline">{user.name}</span>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="rounded-md border border-line px-3 py-1.5 text-foreground hover:bg-background"
                    >
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-md bg-accent px-3 py-1.5 font-medium text-white hover:opacity-90"
                >
                  Sign in
                </Link>
              )}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">
          {children}
        </main>

        <footer className="border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-5 text-xs text-muted">
            Built with the community, for the community. Matching is
            AI-assisted — always use your own judgement.
          </div>
        </footer>
      </body>
    </html>
  );
}
