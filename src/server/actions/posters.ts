"use server";

import { requireAdmin } from "@/lib/auth";
import { bool, fileUrl, str } from "@/lib/form";
import { parseDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish } from "./helpers";

/** The CMS manages one popup poster per school: update the latest one or create it. */
export async function savePoster(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const imageUrl = fileUrl(formData, "imageUrl");
  const expiry = parseDateInput(formData.get("expiresAt"));
  const data = {
    title: str(formData, "title", 200) || "Admissions Open",
    imageUrl,
    ctaText: str(formData, "ctaText", 60) || "Apply Online",
    isActive: bool(formData, "isActive") && Boolean(imageUrl),
    // Expire at the end of the chosen day (India time).
    expiresAt: expiry ? new Date(expiry.getTime() + 24 * 60 * 60 * 1000 - 1000) : null,
  };

  const existing = await prisma.posterBanner.findFirst({
    where: { schoolId: admin.schoolId },
    orderBy: { updatedAt: "desc" },
  });
  if (existing) {
    await prisma.posterBanner.update({ where: { id: existing.id }, data });
    if (existing.imageUrl && existing.imageUrl !== imageUrl) {
      await removeStoredFile(existing.imageUrl, admin.schoolId);
    }
  } else {
    await prisma.posterBanner.create({ data: { schoolId: admin.schoolId, ...data } });
  }
  finish(null, "/admin/posters", "saved", admin.schoolId);
}

export async function saveTicker(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const tickerText = str(formData, "tickerText", 500);
  const tickerEnabled = bool(formData, "tickerEnabled");
  await prisma.schoolSettings.upsert({
    where: { schoolId: admin.schoolId },
    update: { tickerText, tickerEnabled },
    create: {
      schoolId: admin.schoolId,
      schoolName: "Your School Name",
      tickerText,
      tickerEnabled,
    },
  });
  finish(null, "/admin/posters", "saved", admin.schoolId);
}
