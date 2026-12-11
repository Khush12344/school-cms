"use server";

import { requireAdmin } from "@/lib/auth";
import { fileUrl, float, int, str } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish } from "./helpers";

export async function saveResult(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const academicYear = str(formData, "academicYear", 20);
  const examLabel = str(formData, "examLabel", 80);
  const appeared = Math.max(0, int(formData, "appeared"));
  const passed = Math.min(appeared, Math.max(0, int(formData, "passed")));
  if (!academicYear || !examLabel) return finish(null, "/admin/academics", "error", admin.schoolId);

  const data = {
    academicYear,
    examLabel,
    appeared,
    passed,
    distinctions: Math.max(0, int(formData, "distinctions")),
    passPercent: appeared > 0 ? Math.round((passed / appeared) * 10000) / 100 : 0,
  };
  if (id) {
    await prisma.boardResult.updateMany({ where: { id, schoolId: admin.schoolId }, data });
  } else {
    await prisma.boardResult.create({ data: { schoolId: admin.schoolId, ...data } });
  }
  return finish(null, "/admin/academics", id ? "saved" : "added", admin.schoolId);
}

export async function deleteResult(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  if (id) await prisma.boardResult.deleteMany({ where: { id, schoolId: admin.schoolId } });
  return finish(null, "/admin/academics", "deleted", admin.schoolId);
}

export async function saveTopper(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name", 120);
  if (!name) return finish(null, "/admin/academics", "error", admin.schoolId);

  const photoUrl = fileUrl(formData, "photoUrl");
  const data = {
    name,
    examLabel: str(formData, "examLabel", 80),
    academicYear: str(formData, "academicYear", 20),
    percentage: Math.min(100, Math.max(0, float(formData, "percentage"))),
    photoUrl,
    sortOrder: int(formData, "sortOrder"),
  };
  if (id) {
    const existing = await prisma.topper.findFirst({ where: { id, schoolId: admin.schoolId } });
    if (!existing) return finish(null, "/admin/academics", "error", admin.schoolId);
    await prisma.topper.update({ where: { id: existing.id }, data });
    if (existing.photoUrl && existing.photoUrl !== photoUrl) {
      await removeStoredFile(existing.photoUrl, admin.schoolId);
    }
  } else {
    await prisma.topper.create({ data: { schoolId: admin.schoolId, ...data } });
  }
  return finish(null, "/admin/academics", id ? "saved" : "added", admin.schoolId);
}

export async function deleteTopper(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const existing = id ? await prisma.topper.findFirst({ where: { id, schoolId: admin.schoolId } }) : null;
  if (existing) {
    await prisma.topper.delete({ where: { id: existing.id } });
    await removeStoredFile(existing.photoUrl, admin.schoolId);
  }
  return finish(null, "/admin/academics", "deleted", admin.schoolId);
}
