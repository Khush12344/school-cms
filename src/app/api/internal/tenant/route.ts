import { NextResponse, type NextRequest } from "next/server";
import { isSchoolActiveAndValid, resolveSchoolByHost } from "@/lib/tenant";

export const runtime = "nodejs";

/**
 * Lightweight Node endpoint consumed by Edge middleware to resolve the active
 * tenant for an incoming host (backed by Next.js `unstable_cache`).
 */
export async function GET(request: NextRequest) {
  const rawHost = request.nextUrl.searchParams.get("host") ?? request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const school = await resolveSchoolByHost(rawHost);

  if (!school) {
    return NextResponse.json({ found: false }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  return NextResponse.json(
    {
      found: true,
      id: school.id,
      slug: school.slug,
      isActive: isSchoolActiveAndValid(school),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
