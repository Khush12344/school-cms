"use server";

import bcrypt from "bcryptjs";
import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { str } from "@/lib/form";
import { parseDateInput, tenDigitMobile } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import {
  endSuperadminSession,
  isSuperadminConfigured,
  requireSuperadmin,
  startSuperadminSession,
  verifySuperadminPassword,
} from "@/lib/superadmin-auth";
import { schoolPublicTag, TENANTS_CACHE_TAG } from "@/lib/tenant";

const RESERVED_SUBDOMAINS = new Set([
  "www",
  "admin",
  "superadmin",
  "api",
  "app",
  "mail",
  "cdn",
  "static",
  "assets",
  "root",
  "localhost",
]);

function normalizeSubdomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeCustomDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    ?.split(":")[0]
    ?.replace(/\.+$/, "");
  if (!cleaned) return null;
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) return null;
  return cleaned;
}

export type SuperadminLoginState = { error?: string };

export async function superadminLoginAction(
  _previous: SuperadminLoginState,
  formData: FormData,
): Promise<SuperadminLoginState> {
  if (str(formData, "website")) return { error: "Invalid password." };

  if (!isSuperadminConfigured()) {
    return { error: "SUPERADMIN_PASSWORD is not configured (set at least 8 characters in .env)." };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const key = `superadmin:${ip}`;
  if (!(await rateLimit(key, 8, 15 * 60 * 1000))) {
    return { error: "Too many login attempts. Please wait 15 minutes." };
  }

  const password = String(formData.get("password") ?? "");
  if (!password || !verifySuperadminPassword(password)) {
    return { error: "Invalid superadmin password." };
  }

  await clearRateLimit(key);
  await startSuperadminSession();
  redirect("/superadmin");
}

export async function superadminLogoutAction(): Promise<void> {
  await endSuperadminSession();
  redirect("/superadmin/login");
}

export type CreateSchoolState = { error?: string; success?: string };

export async function createSchoolAction(
  _previous: CreateSchoolState,
  formData: FormData,
): Promise<CreateSchoolState> {
  await requireSuperadmin();

  const name = str(formData, "name", 160);
  const subdomain = normalizeSubdomain(str(formData, "subdomain", 60));
  const rawCustomDomain = str(formData, "customDomain", 200);
  const customDomain = rawCustomDomain ? normalizeCustomDomain(rawCustomDomain) : null;
  const boardType = str(formData, "boardType") === "STATE_BOARD" ? "STATE_BOARD" : "CBSE";
  const email = str(formData, "email", 160).toLowerCase();
  const mobile = tenDigitMobile(str(formData, "mobile", 20));
  const password = String(formData.get("password") ?? "");
  const rawExpiry = parseDateInput(formData.get("planExpiresAt"));
  const planExpiresAt = rawExpiry ? new Date(rawExpiry.getTime() + 24 * 60 * 60 * 1000 - 1000) : null;

  if (name.length < 3) return { error: "School name must be at least 3 characters." };
  if (!/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(subdomain) || RESERVED_SUBDOMAINS.has(subdomain)) {
    return { error: "Subdomain must be 3-50 lowercase letters, digits, or hyphens (and not a reserved word)." };
  }
  if (rawCustomDomain && !customDomain) {
    return { error: "Custom domain must be a valid domain like www.yourschool.in." };
  }
  if (!email.includes("@")) return { error: "Please enter a valid principal email address." };
  if (!mobile) return { error: "Please enter a valid 10-digit principal phone number." };
  if (password.length < 8) return { error: "Initial admin password must be at least 8 characters." };

  const existingSub = await prisma.school.findFirst({
    where: { OR: [{ subdomain }, { slug: subdomain }] },
    select: { id: true },
  });
  if (existingSub) return { error: `Subdomain "${subdomain}" is already in use.` };

  if (customDomain) {
    const existingDomain = await prisma.school.findUnique({ where: { customDomain }, select: { id: true } });
    if (existingDomain) return { error: `Custom domain "${customDomain}" is already assigned to another school.` };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const currentYear = new Date().getFullYear();
  const admissionYear = `${currentYear}-${String((currentYear + 1) % 100).padStart(2, "0")}`;

  const created = await prisma.$transaction(async (tx) => {
    const school = await tx.school.create({
      data: {
        name,
        slug: subdomain,
        subdomain,
        customDomain,
        isActive: true,
        planExpiresAt,
      },
    });

    await tx.schoolSettings.create({
      data: {
        schoolId: school.id,
        schoolName: name,
        boardType,
        email,
        officePhone: `+91 ${mobile}`,
        principalPhone: `+91 ${mobile}`,
        whatsappNumber: `+91 ${mobile}`,
        establishedYear: currentYear,
        admissionYear,
        heroHeadline: `Welcome to ${name}`,
        tagline: "Quality education for every child",
      },
    });

    await tx.posterBanner.create({
      data: {
        schoolId: school.id,
        title: `Admissions Open ${admissionYear}`,
        ctaText: "Apply Online",
        isActive: false,
      },
    });

    await tx.galleryAlbum.createMany({
      data: [
        { schoolId: school.id, title: "Campus and Labs", category: "CAMPUS", sortOrder: 1 },
        { schoolId: school.id, title: "Annual Day", category: "ANNUAL_DAY", sortOrder: 2 },
        { schoolId: school.id, title: "Sports Day", category: "SPORTS_DAY", sortOrder: 3 },
        { schoolId: school.id, title: "National Festivals", category: "FESTIVALS", sortOrder: 4 },
      ],
    });

    await tx.adminUser.create({
      data: {
        schoolId: school.id,
        name: "Principal",
        email,
        mobile,
        passwordHash,
      },
    });

    return school;
  });

  revalidateTag(TENANTS_CACHE_TAG);
  revalidateTag(schoolPublicTag(created.id));
  revalidatePath("/superadmin");

  return {
    success: `Created "${created.name}" (${created.subdomain}). Admin login: ${email}`,
  };
}

export async function toggleSchoolStatusAction(formData: FormData): Promise<void> {
  await requireSuperadmin();
  const schoolId = str(formData, "schoolId");
  const school = schoolId ? await prisma.school.findUnique({ where: { id: schoolId } }) : null;
  if (!school) redirect("/superadmin?msg=error");

  await prisma.school.update({
    where: { id: school.id },
    data: { isActive: !school.isActive },
  });

  revalidateTag(TENANTS_CACHE_TAG);
  revalidateTag(schoolPublicTag(school.id));
  revalidatePath("/superadmin");
  redirect("/superadmin?msg=status");
}

export async function updateSchoolDomainAction(formData: FormData): Promise<void> {
  await requireSuperadmin();
  const schoolId = str(formData, "schoolId");
  const rawDomain = str(formData, "customDomain", 200);
  const customDomain = rawDomain ? normalizeCustomDomain(rawDomain) : null;
  const rawExpiry = parseDateInput(formData.get("planExpiresAt"));
  const planExpiresAt = rawExpiry ? new Date(rawExpiry.getTime() + 24 * 60 * 60 * 1000 - 1000) : null;

  if (!schoolId || (rawDomain && !customDomain)) {
    redirect("/superadmin?msg=domain-error");
  }

  try {
    await prisma.school.update({
      where: { id: schoolId },
      data: {
        customDomain,
        ...(formData.has("planExpiresAt") ? { planExpiresAt } : {}),
      },
    });
  } catch (error) {
    console.error("Could not update school domain", error);
    redirect("/superadmin?msg=domain-error");
  }

  revalidateTag(TENANTS_CACHE_TAG);
  revalidateTag(schoolPublicTag(schoolId));
  revalidatePath("/superadmin");
  redirect("/superadmin?msg=domain-saved");
}

export async function resetSchoolAdminPasswordAction(formData: FormData): Promise<void> {
  await requireSuperadmin();
  const schoolId = str(formData, "schoolId");
  const newPassword = String(formData.get("newPassword") ?? "");
  if (!schoolId || newPassword.length < 8) {
    redirect("/superadmin?msg=password-error");
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.adminUser.updateMany({
    where: { schoolId },
    data: {
      passwordHash,
      sessionVersion: { increment: 1 },
    },
  });

  revalidatePath("/superadmin");
  redirect("/superadmin?msg=password-reset");
}
