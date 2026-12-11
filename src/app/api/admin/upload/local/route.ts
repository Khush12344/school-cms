import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { MAX_IMAGE_UPLOAD_BYTES, MAX_PDF_UPLOAD_BYTES } from "@/lib/constants";
import { isTenantUploadKey, localUploadsAllowed, matchesFileSignature, writeLocalFile } from "@/lib/storage";

export const runtime = "nodejs";

/** Development fallback: receives the file body and saves it under public/uploads/schools/${schoolId}/... */
export async function PUT(request: NextRequest) {
  if (!localUploadsAllowed()) {
    return NextResponse.json({ error: "Local uploads are disabled. Configure S3 storage." }, { status: 403 });
  }
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const key = request.nextUrl.searchParams.get("key") ?? "";
  if (!isTenantUploadKey(key, admin.schoolId)) {
    return NextResponse.json({ error: "Invalid upload key." }, { status: 400 });
  }

  const ext = key.slice(key.lastIndexOf(".") + 1);
  const maxBytes = ext === "pdf" ? MAX_PDF_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
  const limitLabel = ext === "pdf" ? "10 MB" : "5 MB";

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > maxBytes) {
    return NextResponse.json({ error: `File is larger than ${limitLabel}.` }, { status: 413 });
  }

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0) return NextResponse.json({ error: "Empty file." }, { status: 400 });
  if (bytes.byteLength > maxBytes) {
    return NextResponse.json({ error: `File is larger than ${limitLabel}.` }, { status: 413 });
  }

  if (!matchesFileSignature(bytes, ext)) {
    return NextResponse.json({ error: "The file content does not match its type." }, { status: 400 });
  }

  await writeLocalFile(key, bytes);
  return NextResponse.json({ ok: true });
}
