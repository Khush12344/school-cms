"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { endSession, requireAdmin, safeAdminPath, startSession } from "@/lib/auth";
import { str } from "@/lib/form";
import { tenDigitMobile } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";

export type LoginState = { error?: string };

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  // Honeypot for bots
  if (str(formData, "website")) {
    return { error: "Wrong email / mobile number or password." };
  }

  const school = await getCurrentSchoolOrNull();
  if (!school || !isSchoolActiveAndValid(school)) {
    return { error: "This school account is currently unavailable." };
  }

  const identifier = String(formData.get("identifier") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";
  const next = safeAdminPath(formData.get("next"));

  if (!identifier || !password) return { error: "Please enter your email / mobile number and password." };

  const limiterKey = `login:${school.id}:${identifier}`;
  if (!(await rateLimit(limiterKey, 8, 15 * 60 * 1000))) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const mobile = identifier.includes("@") ? null : tenDigitMobile(identifier);
  const user = identifier.includes("@")
    ? await prisma.adminUser.findUnique({ where: { schoolId_email: { schoolId: school.id, email: identifier } } })
    : mobile
      ? await prisma.adminUser.findUnique({ where: { schoolId_mobile: { schoolId: school.id, mobile } } })
      : null;

  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) return { error: "Wrong email / mobile number or password." };

  await clearRateLimit(limiterKey);
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await startSession(user.id, school.id, user.sessionVersion, remember);
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export type PasswordState = { error?: string; success?: boolean };

export async function changePasswordAction(_previous: PasswordState, formData: FormData): Promise<PasswordState> {
  const admin = await requireAdmin();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  if (next !== confirm) return { error: "New password and confirmation do not match." };

  const user = await prisma.adminUser.findFirst({ where: { id: admin.id, schoolId: admin.schoolId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { error: "Current password is wrong." };
  }

  const updated = await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 12), sessionVersion: { increment: 1 } },
  });
  // Old cookies on other phones stop working; keep this device logged in for 30 days.
  await startSession(updated.id, admin.schoolId, updated.sessionVersion, true);
  return { success: true };
}
