import "server-only";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { cache } from "react";
import type { School } from "@prisma/client";
import { prisma } from "./prisma";

export const TENANTS_CACHE_TAG = "tenants";

export function normalizeHost(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  const first = rawHost.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) return "";
  // Strip port while preserving IPv6 brackets if present
  const withoutPort = first.startsWith("[")
    ? first.replace(/^(\[[^\]]+\])(:\d+)?$/, "$1")
    : first.replace(/:\d+$/, "");
  return withoutPort.replace(/\.+$/, "");
}

function isIpOrLocalhost(host: string): boolean {
  if (!host) return true;
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
}

export function extractSubdomain(host: string): string | null {
  if (!host || isIpOrLocalhost(host)) return null;

  if (host.endsWith(".localhost")) {
    const sub = host.slice(0, -".localhost".length);
    return sub && !sub.includes(".") && sub !== "www" ? sub : null;
  }

  const rootEnv = normalizeHost(process.env.NEXT_PUBLIC_ROOT_DOMAIN);
  const rootDomain = rootEnv.startsWith("www.") ? rootEnv.slice(4) : rootEnv;
  if (rootDomain) {
    if (host === rootDomain || host === `www.${rootDomain}`) return null;
    if (host.endsWith(`.${rootDomain}`)) {
      const sub = host.slice(0, -(rootDomain.length + 1));
      return sub && !sub.includes(".") && sub !== "www" ? sub : null;
    }
    return null;
  }

  // Without NEXT_PUBLIC_ROOT_DOMAIN, treat *.vercel.app root (3 labels) as platform fallback
  const parts = host.split(".");
  if (host.endsWith(".vercel.app") && parts.length <= 3) return null;
  if (parts.length >= 3 && parts[0] !== "www") return parts[0];
  return null;
}

function isPlatformFallbackHost(host: string): boolean {
  if (isIpOrLocalhost(host)) return true;
  const rootEnv = normalizeHost(process.env.NEXT_PUBLIC_ROOT_DOMAIN);
  const rootDomain = rootEnv.startsWith("www.") ? rootEnv.slice(4) : rootEnv;
  if (rootDomain && (host === rootDomain || host === `www.${rootDomain}`)) return true;
  if (!rootDomain && host.endsWith(".vercel.app") && host.split(".").length <= 3) return true;
  return false;
}

function reviveSchoolDates(row: School | null): School | null {
  if (!row) return null;
  return {
    ...row,
    planExpiresAt: row.planExpiresAt ? new Date(row.planExpiresAt) : null,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

const lookupSchoolByNormalizedHost = unstable_cache(
  async (host: string): Promise<School | null> => {
    if (host && !isIpOrLocalhost(host)) {
      const bare = host.startsWith("www.") ? host.slice(4) : host;
      const candidates = Array.from(new Set([host, bare, `www.${bare}`]));
      const byDomain = await prisma.school.findFirst({
        where: { customDomain: { in: candidates } },
      });
      if (byDomain) return byDomain;

      const sub = extractSubdomain(host);
      if (sub) {
        const bySubdomain = await prisma.school.findUnique({ where: { subdomain: sub } });
        if (bySubdomain) return bySubdomain;
      }
    }

    if (isPlatformFallbackHost(host)) {
      return (
        (await prisma.school.findUnique({ where: { slug: "demo" } })) ??
        (await prisma.school.findFirst({ orderBy: { createdAt: "asc" } }))
      );
    }

    return null;
  },
  ["tenant-host-lookup"],
  { tags: [TENANTS_CACHE_TAG], revalidate: 60 },
);

export async function resolveSchoolByHost(rawHost: string | null | undefined): Promise<School | null> {
  const host = normalizeHost(rawHost);
  const row = await lookupSchoolByNormalizedHost(host);
  return reviveSchoolDates(row);
}

export const getCurrentSchoolOrNull = cache(async (): Promise<School | null> => {
  const h = await headers();
  const rawHost = h.get("x-forwarded-host") ?? h.get("host");
  return resolveSchoolByHost(rawHost);
});

export const getCurrentSchool = cache(async (): Promise<School> => {
  const school = await getCurrentSchoolOrNull();
  if (!school) {
    throw new Error("School tenant not found for the current host.");
  }
  return school;
});

export function schoolPublicTag(schoolId: string): string {
  return `school:${schoolId}:public`;
}

export function isSchoolActiveAndValid(school: Pick<School, "isActive" | "planExpiresAt">): boolean {
  if (!school.isActive) return false;
  if (school.planExpiresAt && school.planExpiresAt.getTime() <= Date.now()) return false;
  return true;
}
