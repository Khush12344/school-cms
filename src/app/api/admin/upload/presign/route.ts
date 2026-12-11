import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isUploadFolder } from "@/lib/constants";
import { createUploadTarget, UploadError } from "@/lib/storage";

export const runtime = "nodejs";

/** Returns a short-lived upload URL for one file scoped to schools/${schoolId}/... */
export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  let body: { folder?: unknown; contentType?: unknown; size?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!isUploadFolder(body.folder) || typeof body.contentType !== "string" || typeof body.size !== "number") {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  try {
    const target = await createUploadTarget({
      schoolId: admin.schoolId,
      folder: body.folder,
      contentType: body.contentType,
      size: body.size,
    });
    return NextResponse.json(target);
  } catch (error) {
    if (error instanceof UploadError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Presign failed", error);
    return NextResponse.json({ error: "Could not prepare the upload. Please try again." }, { status: 500 });
  }
}
