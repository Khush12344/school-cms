import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  SUPERADMIN_COOKIE,
  verifySession,
  verifySuperadminSession,
} from "@/lib/session";

type TenantResolution =
  | { found: false }
  | { found: true; id: string; slug: string; isActive: boolean };

function internalBaseUrl(request: NextRequest): string {
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").toLowerCase();
  const hostname = host.split(":")[0] ?? "";
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "127.0.0.1") {
    const port = request.nextUrl.port || process.env.PORT || "3000";
    return `http://127.0.0.1:${port}`;
  }
  return request.nextUrl.origin;
}

async function fetchTenant(request: NextRequest): Promise<TenantResolution | null> {
  const rawHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  try {
    const url = `${internalBaseUrl(request)}/api/internal/tenant?host=${encodeURIComponent(rawHost)}`;
    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 404) return { found: false };
    if (!response.ok) return null;
    return (await response.json()) as TenantResolution;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Platform Superadmin routes (/superadmin) bypass tenant suspension
  if (pathname.startsWith("/superadmin")) {
    if (pathname === "/superadmin/login") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    const ok = await verifySuperadminSession(request.cookies.get(SUPERADMIN_COOKIE)?.value);
    if (!ok) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/superadmin/login";
      loginUrl.search = "";
      return NextResponse.redirect(loginUrl);
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  // Internal tenant endpoint, health/schedule pings, and status pages do not recurse or get tenant-blocked
  if (
    pathname.startsWith("/api/internal/") ||
    pathname === "/api/health" ||
    pathname.startsWith("/api/schedules/") ||
    pathname === "/suspended" ||
    pathname === "/school-not-found"
  ) {
    return NextResponse.next();
  }

  // 2. Resolve tenant for incoming host
  const tenant = await fetchTenant(request);
  if (tenant && !tenant.found) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "School not found." }, { status: 404 });
    }
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/school-not-found";
    notFoundUrl.search = "";
    return NextResponse.rewrite(notFoundUrl, { status: 404 });
  }

  if (tenant && tenant.found && !tenant.isActive) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Account Renewal Pending" }, { status: 403 });
    }
    const suspendedUrl = request.nextUrl.clone();
    suspendedUrl.pathname = "/suspended";
    suspendedUrl.search = "";
    return NextResponse.rewrite(suspendedUrl, { status: 403 });
  }

  // 3. Guard /admin and /api/admin with strict schoolId-scoped session cookie
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (pathname === "/admin/login") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }

    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
    const schoolMatches = Boolean(session && tenant?.found && session.sid === tenant.id);

    if (!session || !schoolMatches) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Please log in again." }, { status: 401 });
      }
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.search = "";
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|samples/|uploads/|robots\\.txt|sitemap\\.xml).*)",
  ],
};
