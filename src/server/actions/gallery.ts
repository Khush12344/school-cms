"use server";

import { requireAdmin } from "@/lib/auth";
import { isAlbumCategory, type AlbumCategoryValue } from "@/lib/constants";
import { int, str } from "@/lib/form";
import { parseDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { removeStoredFile } from "@/lib/storage";
import { finish, refreshSite } from "./helpers";

export async function saveAlbum(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title", 160);
  const category = str(formData, "category");
  if (!title) return finish(formData, "/admin/gallery", "error", admin.schoolId);
  const albumCategory: AlbumCategoryValue = isAlbumCategory(category) ? category : "OTHER";

  const data = {
    title,
    category: albumCategory,
    description: str(formData, "description", 1000),
    eventDate: parseDateInput(formData.get("eventDate")),
    sortOrder: int(formData, "sortOrder"),
  };
  if (id) {
    const existing = await prisma.galleryAlbum.findFirst({ where: { id, schoolId: admin.schoolId } });
    if (!existing) return finish(formData, "/admin/gallery", "error", admin.schoolId);
    await prisma.galleryAlbum.update({ where: { id: existing.id }, data });
    return finish(null, `/admin/gallery/${existing.id}`, "saved", admin.schoolId);
  }
  const album = await prisma.galleryAlbum.create({ data: { schoolId: admin.schoolId, ...data } });
  return finish(null, `/admin/gallery/${album.id}`, "added", admin.schoolId);
}

export async function deleteAlbum(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const album = id
    ? await prisma.galleryAlbum.findFirst({
        where: { id, schoolId: admin.schoolId },
        include: { photos: { where: { schoolId: admin.schoolId } } },
      })
    : null;
  if (album) {
    await prisma.galleryAlbum.delete({ where: { id: album.id } });
    const urls = new Set(album.photos.map((p) => p.url));
    if (album.coverUrl) urls.add(album.coverUrl);
    for (const url of urls) await removeStoredFile(url, admin.schoolId);
  }
  return finish(null, "/admin/gallery", "deleted", admin.schoolId);
}

export type NewPhoto = { url: string; caption?: string; width?: number; height?: number };

/** Called by the bulk uploader after the files are in storage. */
export async function addPhotos(albumId: string, photos: NewPhoto[]): Promise<{ added: number }> {
  const admin = await requireAdmin();
  const album = await prisma.galleryAlbum.findFirst({
    where: { id: albumId, schoolId: admin.schoolId },
    select: { id: true, coverUrl: true },
  });
  if (!album) throw new Error("Album not found.");

  const valid = photos
    .filter((p) => typeof p.url === "string" && (p.url.startsWith("/uploads/") || /^https?:\/\//.test(p.url)))
    .slice(0, 100);
  if (valid.length === 0) return { added: 0 };

  const last = await prisma.galleryPhoto.findFirst({
    where: { albumId: album.id, schoolId: admin.schoolId },
    orderBy: { sortOrder: "desc" },
  });
  const start = (last?.sortOrder ?? 0) + 1;
  await prisma.galleryPhoto.createMany({
    data: valid.map((p, i) => ({
      schoolId: admin.schoolId,
      albumId: album.id,
      url: p.url,
      caption: (p.caption ?? "").slice(0, 200),
      width: Math.max(0, Math.round(p.width ?? 0)),
      height: Math.max(0, Math.round(p.height ?? 0)),
      sortOrder: start + i,
    })),
  });
  if (!album.coverUrl) {
    await prisma.galleryAlbum.update({ where: { id: album.id }, data: { coverUrl: valid[0].url } });
  }
  refreshSite(admin.schoolId);
  return { added: valid.length };
}

export async function updatePhoto(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const albumId = str(formData, "albumId");
  if (id) {
    await prisma.galleryPhoto.updateMany({
      where: { id, schoolId: admin.schoolId },
      data: { caption: str(formData, "caption", 200) },
    });
  }
  return finish(null, `/admin/gallery/${albumId}`, "saved", admin.schoolId);
}

export async function setAlbumCover(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const albumId = str(formData, "albumId");
  const photo = await prisma.galleryPhoto.findFirst({
    where: { id: str(formData, "id"), schoolId: admin.schoolId, albumId },
  });
  if (photo) {
    await prisma.galleryAlbum.updateMany({
      where: { id: albumId, schoolId: admin.schoolId },
      data: { coverUrl: photo.url },
    });
  }
  return finish(null, `/admin/gallery/${albumId}`, "saved", admin.schoolId);
}

export async function deletePhoto(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const albumId = str(formData, "albumId");
  const photo = await prisma.galleryPhoto.findFirst({
    where: { id: str(formData, "id"), schoolId: admin.schoolId },
  });
  if (photo) {
    await prisma.galleryPhoto.delete({ where: { id: photo.id } });
    const album = await prisma.galleryAlbum.findFirst({ where: { id: photo.albumId, schoolId: admin.schoolId } });
    if (album && album.coverUrl === photo.url) {
      const next = await prisma.galleryPhoto.findFirst({
        where: { albumId: album.id, schoolId: admin.schoolId },
        orderBy: { sortOrder: "asc" },
      });
      await prisma.galleryAlbum.update({ where: { id: album.id }, data: { coverUrl: next?.url ?? "" } });
    }
    await removeStoredFile(photo.url, admin.schoolId);
  }
  return finish(null, `/admin/gallery/${albumId}`, "deleted", admin.schoolId);
}
