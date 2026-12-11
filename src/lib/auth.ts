import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import {
  REMEMBER_ME_SECONDS,
  SESSION_COOKIE,
  SHORT_SESSION_SECONDS,
  signSession,
  verifySession,
} from "./session";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "./tenant";

export type AdminIdentity = {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  mobile: string;
  sessionVersion: number;
};

/**
 * Full session check (signature, expiry, tenant schoolId match, school isActive,
 * and sessionVersion in the database).
 */
export async function getAdminSession(): Promise<AdminIdentity | null> {
  const school = await getCurrentSchoolOrNull();
  if (!school || !isSchoolActiveAndValid(school)) return null;

  const store = await cookies();
  const payload = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!payload || payload.sid !== school.id) return null;

  const user = await prisma.adminUser.findFirst({
    where: { id: payload.uid, schoolId: school.id },
    select: { id: true, schoolId: true, name: true, email: true, mobile: true, sessionVersion: true },
  });
  if (!user || user.sessionVersion !== payload.v) return null;
  return user;
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Sets the HTTP-only login cookie strictly scoped to schoolId. */
export async function startSession(
  userId: string,
  schoolId: string,
  sessionVersion: number,
  remember: boolean,
): Promise<void> {
  const seconds = remember ? REMEMBER_ME_SECONDS : SHORT_SESSION_SECONDS;
  const token = await signSession({
    uid: userId,
    sid: schoolId,
    v: sessionVersion,
    exp: Math.floor(Date.now() / 1000) + seconds,
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: seconds } : {}),
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Only allow redirects back into the admin area. */
export function safeAdminPath(value: FormDataEntryValue | string | null | undefined): string {
  if (typeof value !== "string") return "/admin";
  if (!value.startsWith("/admin") || value.startsWith("//") || value.startsWith("/admin/login")) return "/admin";
  return value;
}
