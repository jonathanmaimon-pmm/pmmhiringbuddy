import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import type { Role, User } from "@/generated/prisma/client";

// NOTE: This is a deliberately minimal session for the MVP — a signed-in user
// is identified by their id in an httpOnly cookie, with no password. Replace
// with real authentication (e.g. magic links / OAuth) before going live.
const COOKIE = "pmm_uid";

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const id = store.get(COOKIE)?.value;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id } });
}

export async function signIn(
  email: string,
  name: string,
  role: Role,
): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: { name: name.trim(), role },
    create: { email: normalizedEmail, name: name.trim(), role },
  });

  const store = await cookies();
  store.set(COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return user;
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}
