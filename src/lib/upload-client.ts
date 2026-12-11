/**
 * Browser-side upload helper used by the admin upload fields.
 * 1. Photos are resized and re-encoded to WebP (JPEG fallback) below ~400 KB,
 *    so a 5 MB phone photo uploads quickly on a slow 4G connection.
 * 2. The server hands back a presigned / local upload URL.
 * 3. The file is PUT straight to storage and the public URL is returned.
 */
import {
  IMAGE_TARGET_BYTES,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_PDF_UPLOAD_BYTES,
  type UploadFolder,
} from "./constants";

export type UploadedFile = {
  url: string;
  name: string;
  kind: "image" | "pdf";
  width: number;
  height: number;
  size: number;
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(
  file: File,
  maxDimension = 1600,
  targetBytes = IMAGE_TARGET_BYTES,
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    let quality = 0.82;
    let type = "image/webp";
    let best: { blob: Blob; width: number; height: number } | null = null;

    for (let attempt = 0; attempt < 8; attempt++) {
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) break;
      context.fillStyle = "#ffffff"; // flatten transparent PNGs for the JPEG fallback
      context.fillRect(0, 0, width, height);
      context.drawImage(bitmap, 0, 0, width, height);

      const blob = await canvasToBlob(canvas, type, quality);
      if (!blob) break;
      // Older Safari cannot encode WebP and silently returns PNG: switch to JPEG.
      if (blob.type !== type) {
        type = "image/jpeg";
        continue;
      }
      best = { blob, width, height };
      if (blob.size <= targetBytes) break;
      if (quality > 0.55) quality -= 0.12;
      else scale *= 0.8;
    }

    if (!best) throw new Error("This photo could not be processed. Please try a JPG or PNG file.");
    return best;
  } finally {
    bitmap.close();
  }
}

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (data.error) return data.error;
  } catch {
    // not JSON
  }
  return `Upload failed (error ${response.status}). Please try again.`;
}

export async function uploadFile(
  file: File,
  folder: UploadFolder,
  options: { allowPdf?: boolean; allowImage?: boolean } = {},
): Promise<UploadedFile> {
  const allowPdf = options.allowPdf ?? true;
  const allowImage = options.allowImage ?? true;
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isImage = IMAGE_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);

  let body: Blob = file;
  let contentType = "application/pdf";
  let width = 0;
  let height = 0;

  if (isPdf && allowPdf) {
    contentType = "application/pdf";
  } else if (isImage && allowImage) {
    const compressed = await compressImage(file);
    body = compressed.blob;
    contentType = compressed.blob.type;
    width = compressed.width;
    height = compressed.height;
  } else {
    const allowed = [allowImage ? "JPG, PNG or WebP photos" : "", allowPdf ? "PDF files" : ""].filter(Boolean).join(" or ");
    throw new Error(`Please choose ${allowed}.`);
  }

  const maxBytes = contentType === "application/pdf" ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
  if (body.size > maxBytes) {
    const limitLabel = contentType === "application/pdf" ? "10 MB" : "5 MB";
    throw new Error(`File is larger than ${limitLabel}. Please choose a smaller file.`);
  }

  const presign = await fetch("/api/admin/upload/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder, contentType, size: body.size }),
  });
  if (!presign.ok) throw new Error(await readError(presign));
  const target = (await presign.json()) as { uploadUrl: string; publicUrl: string };

  const put = await fetch(target.uploadUrl, { method: "PUT", headers: { "Content-Type": contentType }, body });
  if (!put.ok) throw new Error(await readError(put));

  return {
    url: target.publicUrl,
    name: file.name,
    kind: contentType === "application/pdf" ? "pdf" : "image",
    width,
    height,
    size: body.size,
  };
}
