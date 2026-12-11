"use server";

import { requireAdmin } from "@/lib/auth";
import { isNoticeCategory } from "@/lib/constants";
import { bool, fileUrl, str } from "@/lib/form";
import { parseDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish } from "./helpers";

/** Create (no id) or update (with id) a notice / holiday / trip circular. */
export async function saveNotice(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title", 200);
  const category = str(formData, "category");
  if (!title || !isNoticeCategory(category)) return finish(formData, "/admin/notices", "error", admin.schoolId);

  const attachmentUrl = fileUrl(formData, "attachmentUrl");
  const kindInput = str(formData, "attachmentUrlKind");
  const attachmentKind = attachmentUrl ? (kindInput === "image" ? "image" : "pdf") : "";
  const data = {
    title,
    body: str(formData, "body", 10000),
    category,
    attachmentUrl,
    attachmentKind,
    attachmentName: attachmentUrl ? str(formData, "attachmentUrlName", 200) : "",
    isPinned: bool(formData, "isPinned"),
    isPublished: bool(formData, "isPublished"),
    noticeDate: parseDateInput(formData.get("noticeDate")) ?? new Date(),
  };

  if (id) {
    const existing = await prisma.notice.findFirst({ where: { id, schoolId: admin.schoolId } });
    if (!existing) return finish(formData, "/admin/notices", "error", admin.schoolId);
    await prisma.notice.update({ where: { id: existing.id }, data });
    if (existing.attachmentUrl && existing.attachmentUrl !== attachmentUrl) {
      await removeStoredFile(existing.attachmentUrl, admin.schoolId);
    }
    return finish(null, "/admin/notices", "saved", admin.schoolId);
  }
  await prisma.notice.create({ data: { schoolId: admin.schoolId, ...data } });
  finish(null, "/admin/notices", "added", admin.schoolId);
}

export async function toggleNoticePin(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const notice = id ? await prisma.notice.findFirst({ where: { id, schoolId: admin.schoolId } }) : null;
  if (notice) await prisma.notice.update({ where: { id: notice.id }, data: { isPinned: !notice.isPinned } });
  finish(formData, "/admin/notices", "saved", admin.schoolId);
}

export async function deleteNotice(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const notice = id ? await prisma.notice.findFirst({ where: { id, schoolId: admin.schoolId } }) : null;
  if (notice) {
    await prisma.notice.delete({ where: { id: notice.id } });
    await removeStoredFile(notice.attachmentUrl, admin.schoolId);
  }
  finish(formData, "/admin/notices", "deleted", admin.schoolId);
}
