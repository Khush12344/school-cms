"use server";

import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { bool, fileUrl, int, str } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish } from "./helpers";

const TEXT_FIELDS = [
  "schoolName",
  "schoolNameKn",
  "tagline",
  "taglineKn",
  "affiliationNo",
  "schoolCode",
  "udiseCode",
  "heroHeadline",
  "heroHeadlineKn",
  "heroSubheadline",
  "heroSubheadlineKn",
  "admissionYear",
  "principalName",
  "principalQualification",
  "principalMessage",
  "officePhone",
  "principalPhone",
  "whatsappNumber",
  "email",
  "address",
  "pinCode",
  "officeHours",
  "teacherSectionRatio",
  "specialEducator",
  "counsellor",
  "classroomSizeSqm",
  "labSizeSqm",
] as const;

const URL_FIELDS = ["logoUrl", "heroImageUrl", "principalPhotoUrl", "admissionFormUrl", "inspectionVideoUrl"] as const;
const STORED_FILE_FIELDS = ["logoUrl", "heroImageUrl", "principalPhotoUrl", "admissionFormUrl"] as const;

const INT_FIELDS = [
  "establishedYear",
  "facultyCount",
  "totalTeachers",
  "pgtCount",
  "tgtCount",
  "prtCount",
  "campusAreaSqm",
  "classroomsCount",
  "labsCount",
  "boysToilets",
  "girlsToilets",
] as const;

const BOOL_FIELDS = ["internetFacility"] as const;

/** Accepts either the embed URL or the whole <iframe> code copied from Google Maps. */
function mapEmbed(raw: string): string {
  const fromIframe = raw.match(/src="([^"]+)"/)?.[1] ?? raw;
  const url = fromIframe.replace(/&amp;/g, "&").trim();
  return /^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(url) ? url : "";
}

/**
 * Saves any subset of the school settings for the current schoolId.
 * Automatically deletes any replaced or cleared stored media files from R2/S3/local.
 */
export async function saveSettings(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const data: Record<string, string | number | boolean> = {};

  for (const key of TEXT_FIELDS) {
    if (formData.has(key)) data[key] = str(formData, key, key === "principalMessage" ? 5000 : 300);
  }
  for (const key of URL_FIELDS) {
    if (formData.has(key)) data[key] = fileUrl(formData, key);
  }
  for (const key of INT_FIELDS) {
    if (formData.has(key)) data[key] = Math.max(0, int(formData, key));
  }
  const declaredBools = formData.getAll("__bools").map(String);
  for (const key of BOOL_FIELDS) {
    if (declaredBools.includes(key)) data[key] = bool(formData, key);
  }
  if (formData.has("mapEmbedUrl")) data.mapEmbedUrl = mapEmbed(str(formData, "mapEmbedUrl", 2000));
  if (formData.has("email")) data.email = str(formData, "email", 200).toLowerCase();
  if (formData.has("boardType")) {
    data.boardType = str(formData, "boardType") === "STATE_BOARD" ? "STATE_BOARD" : "CBSE";
  }
  if ("schoolName" in data && !data.schoolName) delete data.schoolName;

  const existing = await prisma.schoolSettings.findUnique({ where: { schoolId: admin.schoolId } });

  const update = data as unknown as Prisma.SchoolSettingsUpdateInput;
  const create = {
    school: { connect: { id: admin.schoolId } },
    schoolName: "Your School Name",
    ...data,
  } as unknown as Prisma.SchoolSettingsCreateInput;

  await prisma.schoolSettings.upsert({ where: { schoolId: admin.schoolId }, update, create });

  if (typeof data.schoolName === "string" && data.schoolName) {
    await prisma.school.update({ where: { id: admin.schoolId }, data: { name: data.schoolName } });
  }

  if (existing) {
    for (const key of STORED_FILE_FIELDS) {
      if (key in data && existing[key] && existing[key] !== data[key]) {
        await removeStoredFile(existing[key], admin.schoolId);
      }
    }
  }

  finish(formData, "/admin/settings", "saved", admin.schoolId);
}
