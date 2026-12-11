import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { maxUploadBytesForContentType, UPLOAD_CONTENT_TYPES, type UploadFolder } from "./constants";

/**
 * Single storage adapter for every upload in the CMS.
 *
 * - S3-compatible mode (Cloudflare R2, Supabase Storage, AWS S3): the browser
 *   PUTs the file straight to a short-lived presigned URL, so large PDFs never
 *   pass through the (size-limited) serverless function.
 * - Local mode (development): files are PUT to /api/admin/upload/local and
 *   written to public/uploads.
 *
 * All multi-tenant keys are prefixed with `schools/${schoolId}/...`.
 */

export type UploadTarget = {
  /** Where the browser should send the file with a PUT request */
  uploadUrl: string;
  /** Public URL saved in the database once the upload succeeds */
  publicUrl: string;
  key: string;
};

type S3Config = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
};

function s3Config(): S3Config | null {
  const endpoint = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const publicBaseUrl = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) return null;
  return {
    endpoint: endpoint.replace(/\/$/, ""),
    region: process.env.S3_REGION || "auto",
    bucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl: publicBaseUrl.replace(/\/$/, ""),
  };
}

export function localUploadsAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_LOCAL_UPLOADS === "true";
}

function client(config: S3Config): AwsClient {
  return new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: "s3",
    region: config.region,
  });
}

/** Key layout: schools/<schoolId>/<folder>/<yyyy>/<mm>/<random>.<ext> (plus legacy non-prefixed keys). */
export const LOCAL_KEY_PATTERN =
  /^(?:schools\/[a-z0-9_-]{8,40}\/)?[a-z]+\/\d{4}\/\d{2}\/[a-z0-9]{16,40}\.(jpg|png|webp|pdf)$/;

export function isTenantUploadKey(key: string, schoolId: string): boolean {
  return LOCAL_KEY_PATTERN.test(key) && key.startsWith(`schools/${schoolId}/`);
}

function buildKey(schoolId: string, folder: UploadFolder, contentType: string): string {
  const safeSchoolId = schoolId.replace(/[^a-zA-Z0-9_-]/g, "");
  const ext = UPLOAD_CONTENT_TYPES[contentType];
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const random = crypto.randomUUID().replace(/-/g, "");
  return `schools/${safeSchoolId}/${folder}/${now.getUTCFullYear()}/${month}/${random}.${ext}`;
}

export class UploadError extends Error {}

export async function createUploadTarget(input: {
  schoolId: string;
  folder: UploadFolder;
  contentType: string;
  size: number;
}): Promise<UploadTarget> {
  if (!UPLOAD_CONTENT_TYPES[input.contentType]) {
    throw new UploadError("Only JPG, PNG, WebP images and PDF files can be uploaded.");
  }
  const maxBytes = maxUploadBytesForContentType(input.contentType);
  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > maxBytes) {
    const limitLabel = input.contentType === "application/pdf" ? "10 MB" : "5 MB";
    throw new UploadError(`File is larger than ${limitLabel}. Please choose a smaller file.`);
  }

  const key = buildKey(input.schoolId, input.folder, input.contentType);
  const config = s3Config();

  if (config) {
    const url = new URL(`${config.endpoint}/${config.bucket}/${key}`);
    url.searchParams.set("X-Amz-Expires", "600");
    const signed = await client(config).sign(url.toString(), { method: "PUT", aws: { signQuery: true } });
    return { uploadUrl: signed.url, publicUrl: `${config.publicBaseUrl}/${key}`, key };
  }

  if (!localUploadsAllowed()) {
    throw new UploadError("File storage is not configured. Set the S3_* and NEXT_PUBLIC_MEDIA_BASE_URL variables.");
  }
  return { uploadUrl: `/api/admin/upload/local?key=${encodeURIComponent(key)}`, publicUrl: `/uploads/${key}`, key };
}

function localPath(key: string): string {
  return path.join(process.cwd(), "public", "uploads", ...key.split("/"));
}

/** Checks the first bytes so a renamed file cannot pretend to be a PDF or image. */
export function matchesFileSignature(bytes: Uint8Array, ext: string): boolean {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  switch (ext) {
    case "pdf":
      return ascii(0, 5) === "%PDF-";
    case "jpg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "png":
      return bytes[0] === 0x89 && ascii(1, 4) === "PNG";
    case "webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    default:
      return false;
  }
}

export async function writeLocalFile(key: string, bytes: Uint8Array): Promise<void> {
  if (!LOCAL_KEY_PATTERN.test(key)) throw new UploadError("Invalid upload key.");
  const filePath = localPath(key);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, bytes);
}

/**
 * Best-effort removal of a file we stored earlier (old poster, deleted photo, replaced setting).
 * Sample files under /samples and foreign URLs are never touched.
 * When `expectedSchoolId` is provided, tenant-prefixed objects are only removed if owned by that school.
 */
export async function removeStoredFile(
  url: string | null | undefined,
  expectedSchoolId?: string,
): Promise<void> {
  if (!url) return;
  try {
    let key: string | null = null;
    let isLocal = false;
    const config = s3Config();

    if (url.startsWith("/uploads/")) {
      key = url.slice("/uploads/".length);
      isLocal = true;
    } else if (config && url.startsWith(`${config.publicBaseUrl}/`)) {
      key = url.slice(config.publicBaseUrl.length + 1);
    }

    if (!key || !LOCAL_KEY_PATTERN.test(key)) return;
    if (expectedSchoolId && key.startsWith("schools/") && !key.startsWith(`schools/${expectedSchoolId}/`)) {
      return;
    }

    if (isLocal) {
      await unlink(localPath(key));
      return;
    }
    if (config) {
      await client(config).fetch(`${config.endpoint}/${config.bucket}/${key}`, { method: "DELETE" });
    }
  } catch (error) {
    console.warn("Could not remove stored file", url, error);
  }
}
