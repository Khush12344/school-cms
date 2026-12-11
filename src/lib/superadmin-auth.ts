import "server-only";
import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  signSuperadminSession,
  SUPERADMIN_COOKIE,
  SUPERADMIN_SESSION_SECONDS,
  verifySuperadminSession,
} from "./session";

export function isSuperadminConfigured(): boolean {
  return Boolean(process.env.SUPERADMIN_PASSWORD && process.env.SUPERADMIN_PASSWORD.length >= 8);
}

export function verifySuperadminPassword(input: string): boolean {
  const configured = process.env.SUPERADMIN_PASSWORD;
  if (!configured || configured.length < 8) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isSuperadminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySuperadminSession(store.get(SUPERADMIN_COOKIE)?.value);
}

export async function requireSuperadmin(): Promise<void> {
  if (!(await isSuperadminAuthenticated())) {
    redirect("/superadmin/login");
  }
}

export async function startSuperadminSession(): Promise<void> {
  const configured = process.env.SUPERADMIN_PASSWORD;
  if (!configured || configured.length < 8) {
    throw new Error("SUPERADMIN_PASSWORD must be configured (at least 8 characters).");
  }
  const token = await signSuperadminSession(configured);
  const store = await cookies();
  store.set(SUPERADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SUPERADMIN_SESSION_SECONDS,
  });
}

export async function endSuperadminSession(): Promise<void> {
  const store = await cookies();
  store.delete(SUPERADMIN_COOKIE);
}
