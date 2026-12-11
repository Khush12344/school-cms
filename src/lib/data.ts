import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { isAlbumCategory, isNoticeCategory } from "./constants";
import { prisma } from "./prisma";
import { getCurrentSchool, schoolPublicTag } from "./tenant";

/**
 * Read-side data access for the public site and admin pages.
 * All public readers are wrapped in Next.js `unstable_cache` keyed and tagged
 * per tenant (`school:${schoolId}:public`) so traffic spikes are served from
 * cache and immediately invalidated on admin edits.
 */

function toDate(value: Date | string): Date;
function toDate(value: Date | string | null | undefined): Date | null;
function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

async function resolveSchoolId(schoolIdOverride?: string): Promise<string> {
  if (schoolIdOverride) return schoolIdOverride;
  return (await getCurrentSchool()).id;
}

// ------------------------------------------------------------------ Settings
function fetchCachedSettings(schoolId: string) {
  return unstable_cache(
    async (sid: string) => {
      const existing = await prisma.schoolSettings.findUnique({ where: { schoolId: sid } });
      if (existing) return existing;
      const school = await prisma.school.findUnique({ where: { id: sid }, select: { name: true } });
      return prisma.schoolSettings.upsert({
        where: { schoolId: sid },
        update: {},
        create: { schoolId: sid, schoolName: school?.name || "Your School Name" },
      });
    },
    ["school-settings", schoolId],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId);
}

export const getSettings = cache(async (schoolIdOverride?: string) => {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const row = await fetchCachedSettings(schoolId);
  return { ...row, updatedAt: toDate(row.updatedAt) };
});

export type Settings = Awaited<ReturnType<typeof getSettings>>;

// ------------------------------------------------------------------- Posters
function fetchCachedActivePoster(schoolId: string) {
  return unstable_cache(
    async (sid: string) => {
      return prisma.posterBanner.findFirst({
        where: {
          schoolId: sid,
          isActive: true,
          imageUrl: { not: "" },
        },
        orderBy: { updatedAt: "desc" },
      });
    },
    ["school-active-poster", schoolId],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId);
}

export const getActivePoster = cache(async (schoolIdOverride?: string) => {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const poster = await fetchCachedActivePoster(schoolId);
  if (!poster) return null;
  const expiresAt = toDate(poster.expiresAt);
  if (expiresAt && expiresAt.getTime() <= Date.now()) return null;
  return {
    ...poster,
    expiresAt,
    createdAt: toDate(poster.createdAt),
    updatedAt: toDate(poster.updatedAt),
  };
});

/** The poster being edited in admin (latest one for this school, uncached). */
export async function getCurrentPoster(schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  return prisma.posterBanner.findFirst({ where: { schoolId }, orderBy: { updatedAt: "desc" } });
}

// ------------------------------------------------------------------- Notices
function fetchCachedNotices(schoolId: string, category: string, take: number) {
  return unstable_cache(
    async (sid: string, cat: string, limit: number) => {
      const where: Prisma.NoticeWhereInput = { schoolId: sid, isPublished: true };
      if (isNoticeCategory(cat)) where.category = cat;
      return prisma.notice.findMany({
        where,
        orderBy: [{ isPinned: "desc" }, { noticeDate: "desc" }],
        take: limit,
      });
    },
    ["school-notices", schoolId, category, String(take)],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, category, take);
}

export async function listNotices(options: { category?: string | null; take?: number; schoolId?: string } = {}) {
  const schoolId = await resolveSchoolId(options.schoolId);
  const category = isNoticeCategory(options.category) ? options.category : "ALL";
  const take = options.take ?? 60;
  const rows = await fetchCachedNotices(schoolId, category, take);
  return rows.map((row) => ({
    ...row,
    noticeDate: toDate(row.noticeDate),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

function fetchCachedNotice(schoolId: string, id: string) {
  return unstable_cache(
    async (sid: string, noticeId: string) => {
      return prisma.notice.findFirst({ where: { id: noticeId, schoolId: sid, isPublished: true } });
    },
    ["school-notice", schoolId, id],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, id);
}

export async function getNotice(id: string, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const row = await fetchCachedNotice(schoolId, id);
  if (!row) return null;
  return {
    ...row,
    noticeDate: toDate(row.noticeDate),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  };
}

// --------------------------------------------------------- Results & Toppers
function fetchCachedResults(schoolId: string, takeKey: string, take?: number) {
  return unstable_cache(
    async (sid: string, limit?: number) => {
      return prisma.boardResult.findMany({
        where: { schoolId: sid },
        orderBy: [{ academicYear: "desc" }, { examLabel: "asc" }],
        take: limit,
      });
    },
    ["school-results", schoolId, takeKey],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, take);
}

export async function listResults(take?: number, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const rows = await fetchCachedResults(schoolId, take ? String(take) : "all", take);
  return rows.map((row) => ({
    ...row,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

function fetchCachedToppers(schoolId: string, takeKey: string, take?: number) {
  return unstable_cache(
    async (sid: string, limit?: number) => {
      return prisma.topper.findMany({
        where: { schoolId: sid },
        orderBy: [{ academicYear: "desc" }, { sortOrder: "asc" }, { percentage: "desc" }],
        take: limit,
      });
    },
    ["school-toppers", schoolId, takeKey],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, take);
}

export async function listToppers(take?: number, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const rows = await fetchCachedToppers(schoolId, take ? String(take) : "all", take);
  return rows.map((row) => ({
    ...row,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

// ----------------------------------------------------------------- Transport
function fetchCachedActiveRoutes(schoolId: string) {
  return unstable_cache(
    async (sid: string) => {
      return prisma.transportRoute.findMany({
        where: { schoolId: sid, isActive: true },
        orderBy: [{ sortOrder: "asc" }, { routeNumber: "asc" }],
      });
    },
    ["school-routes", schoolId],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId);
}

export async function listRoutes(includeInactive = false, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  if (includeInactive) {
    return prisma.transportRoute.findMany({
      where: { schoolId },
      orderBy: [{ sortOrder: "asc" }, { routeNumber: "asc" }],
    });
  }
  const rows = await fetchCachedActiveRoutes(schoolId);
  return rows.map((row) => ({
    ...row,
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

// ------------------------------------------------------ Disclosure & Downloads
function fetchCachedDocuments(schoolId: string, sectionKey: string) {
  return unstable_cache(
    async (sid: string, sec: string) => {
      const where: Prisma.DisclosureDocumentWhereInput = { schoolId: sid };
      if (sec === "CERTIFICATES" || sec === "ACADEMIC" || sec === "GENERAL") where.section = sec;
      return prisma.disclosureDocument.findMany({
        where,
        orderBy: [{ section: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      });
    },
    ["school-documents", schoolId, sectionKey],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, sectionKey);
}

export async function listDocuments(section?: "CERTIFICATES" | "ACADEMIC" | "GENERAL", schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const rows = await fetchCachedDocuments(schoolId, section ?? "ALL");
  return rows.map((row) => ({
    ...row,
    issuedOn: toDate(row.issuedOn),
    validUntil: toDate(row.validUntil),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

function fetchCachedDownloads(schoolId: string) {
  return unstable_cache(
    async (sid: string) => {
      return prisma.disclosureDocument.findMany({
        where: { schoolId: sid, showInDownloads: true, fileUrl: { not: "" } },
        orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      });
    },
    ["school-downloads", schoolId],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId);
}

export async function listDownloads(schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const rows = await fetchCachedDownloads(schoolId);
  return rows.map((row) => ({
    ...row,
    issuedOn: toDate(row.issuedOn),
    validUntil: toDate(row.validUntil),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

function fetchCachedTCs(schoolId: string, query: string, take: number) {
  return unstable_cache(
    async (sid: string, q: string, limit: number) => {
      return prisma.transferCertificate.findMany({
        where: q
          ? {
              schoolId: sid,
              OR: [
                { studentName: { contains: q, mode: "insensitive" } },
                { tcNumber: { contains: q, mode: "insensitive" } },
                { admissionNo: { contains: q, mode: "insensitive" } },
              ],
            }
          : { schoolId: sid },
        orderBy: { issuedOn: "desc" },
        take: limit,
      });
    },
    ["school-tcs", schoolId, query.toLowerCase(), String(take)],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, query, take);
}

export async function searchTransferCertificates(query: string, take = 50, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const q = query.trim();
  const rows = await fetchCachedTCs(schoolId, q, take);
  return rows.map((row) => ({
    ...row,
    issuedOn: toDate(row.issuedOn),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

// ------------------------------------------------------------------- Gallery
function fetchCachedAlbums(schoolId: string, category: string) {
  return unstable_cache(
    async (sid: string, cat: string) => {
      return prisma.galleryAlbum.findMany({
        where: isAlbumCategory(cat) ? { schoolId: sid, category: cat } : { schoolId: sid },
        orderBy: [{ sortOrder: "asc" }, { eventDate: "desc" }, { createdAt: "desc" }],
        include: {
          _count: { select: { photos: true } },
          photos: { where: { schoolId: sid }, take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } },
        },
      });
    },
    ["school-albums", schoolId, category],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, category);
}

export async function listAlbums(category?: string | null, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const cat = isAlbumCategory(category) ? category : "ALL";
  const rows = await fetchCachedAlbums(schoolId, cat);
  return rows.map((row) => ({
    ...row,
    eventDate: toDate(row.eventDate),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
  }));
}

function fetchCachedAlbum(schoolId: string, id: string) {
  return unstable_cache(
    async (sid: string, albumId: string) => {
      return prisma.galleryAlbum.findFirst({
        where: { id: albumId, schoolId: sid },
        include: { photos: { where: { schoolId: sid }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
      });
    },
    ["school-album", schoolId, id],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId, id);
}

export async function getAlbum(id: string, schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const row = await fetchCachedAlbum(schoolId, id);
  if (!row) return null;
  return {
    ...row,
    eventDate: toDate(row.eventDate),
    createdAt: toDate(row.createdAt),
    updatedAt: toDate(row.updatedAt),
    photos: row.photos.map((p) => ({ ...p, createdAt: toDate(p.createdAt) })),
  };
}

// ------------------------------------------------------------------ Counters
function fetchCachedTrustCounters(schoolId: string) {
  return unstable_cache(
    async (sid: string) => {
      const [settings, latestResult, routeCount] = await Promise.all([
        fetchCachedSettings(sid),
        prisma.boardResult.findFirst({
          where: { schoolId: sid },
          orderBy: [{ academicYear: "desc" }, { passPercent: "desc" }],
        }),
        prisma.transportRoute.count({ where: { schoolId: sid, isActive: true } }),
      ]);
      const years = Math.max(0, new Date().getFullYear() - settings.establishedYear);
      return {
        years,
        passPercent: latestResult ? latestResult.passPercent : null,
        faculty: settings.facultyCount,
        routes: routeCount,
      };
    },
    ["school-trust-counters", schoolId],
    { tags: [schoolPublicTag(schoolId)], revalidate: 3600 },
  )(schoolId);
}

/** Numbers for the four hero trust counters. */
export async function getTrustCounters(schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  return fetchCachedTrustCounters(schoolId);
}

/** Admin dashboard summary (uncached, scoped to schoolId). */
export async function getDashboardStats(schoolIdOverride?: string) {
  const schoolId = await resolveSchoolId(schoolIdOverride);
  const [newEnquiries, activeNotices, poster, photos] = await Promise.all([
    prisma.admissionEnquiry.count({ where: { schoolId, status: "NEW" } }),
    prisma.notice.count({ where: { schoolId, isPublished: true } }),
    getActivePoster(schoolId),
    prisma.galleryPhoto.count({ where: { schoolId } }),
  ]);
  return { newEnquiries, activeNotices, posterOn: Boolean(poster), photos };
}

export function albumCover(album: { coverUrl: string; photos?: { url: string }[] }): string {
  return album.coverUrl || album.photos?.[0]?.url || "";
}
