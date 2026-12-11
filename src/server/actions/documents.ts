"use server";

import { requireAdmin } from "@/lib/auth";
import { isDocumentSection } from "@/lib/constants";
import { bool, fileUrl, int, str } from "@/lib/form";
import { parseDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish } from "./helpers";

/** Create or update a statutory / download document (Disclosure sections B, C and Downloads). */
export async function saveDocument(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const section = str(formData, "section");
  const title = str(formData, "title", 200);
  if (!title || !isDocumentSection(section)) return finish(formData, "/admin/disclosure", "error", admin.schoolId);

  const url = fileUrl(formData, "fileUrl");
  const data = {
    section,
    title,
    fileUrl: url,
    issuedOn: parseDateInput(formData.get("issuedOn")),
    validUntil: parseDateInput(formData.get("validUntil")),
    showInDownloads: section === "GENERAL" ? true : bool(formData, "showInDownloads"),
    sortOrder: int(formData, "sortOrder"),
  };

  if (id) {
    const existing = await prisma.disclosureDocument.findFirst({ where: { id, schoolId: admin.schoolId } });
    if (!existing) return finish(formData, "/admin/disclosure", "error", admin.schoolId);
    await prisma.disclosureDocument.update({ where: { id: existing.id }, data });
    if (existing.fileUrl && existing.fileUrl !== url) {
      await removeStoredFile(existing.fileUrl, admin.schoolId);
    }
    return finish(formData, "/admin/disclosure", "saved", admin.schoolId);
  }
  await prisma.disclosureDocument.create({ data: { schoolId: admin.schoolId, ...data } });
  return finish(formData, "/admin/disclosure", "added", admin.schoolId);
}

export async function deleteDocument(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const existing = id ? await prisma.disclosureDocument.findFirst({ where: { id, schoolId: admin.schoolId } }) : null;
  if (existing) {
    await prisma.disclosureDocument.delete({ where: { id: existing.id } });
    await removeStoredFile(existing.fileUrl, admin.schoolId);
  }
  return finish(formData, "/admin/disclosure", "deleted", admin.schoolId);
}

/** Transfer Certificate register (public search on /downloads). */
export async function saveTransferCertificate(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const tcNumber = str(formData, "tcNumber", 60);
  const studentName = str(formData, "studentName", 120);
  const issuedOn = parseDateInput(formData.get("issuedOn"));
  if (!tcNumber || !studentName || !issuedOn) {
    return finish(formData, "/admin/disclosure?tab=downloads", "error", admin.schoolId);
  }

  const nextFileUrl = fileUrl(formData, "fileUrl");
  const data = {
    tcNumber,
    studentName,
    admissionNo: str(formData, "admissionNo", 60),
    className: str(formData, "className", 60),
    issuedOn,
    fileUrl: nextFileUrl,
  };

  try {
    if (id) {
      const existing = await prisma.transferCertificate.findFirst({ where: { id, schoolId: admin.schoolId } });
      if (!existing) return finish(formData, "/admin/disclosure?tab=downloads", "error", admin.schoolId);
      await prisma.transferCertificate.update({ where: { id: existing.id }, data });
      if (existing.fileUrl && existing.fileUrl !== nextFileUrl) {
        await removeStoredFile(existing.fileUrl, admin.schoolId);
      }
    } else {
      await prisma.transferCertificate.create({ data: { schoolId: admin.schoolId, ...data } });
    }
  } catch (error) {
    console.error("Could not save TC", error);
    return finish(formData, "/admin/disclosure?tab=downloads", "error", admin.schoolId);
  }
  return finish(formData, "/admin/disclosure?tab=downloads", id ? "saved" : "added", admin.schoolId);
}

export async function deleteTransferCertificate(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const existing = id ? await prisma.transferCertificate.findFirst({ where: { id, schoolId: admin.schoolId } }) : null;
  if (existing) {
    await prisma.transferCertificate.delete({ where: { id: existing.id } });
    await removeStoredFile(existing.fileUrl, admin.schoolId);
  }
  return finish(formData, "/admin/disclosure?tab=downloads", "deleted", admin.schoolId);
}
