import "server-only";
import { headers } from "next/headers";

/**
 * Absolute site URL for the incoming tenant host (supports custom domains and
 * subdomains), falling back to NEXT_PUBLIC_SITE_URL or localhost.
 */
export async function getBaseUrl(): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host"))?.split(",")[0]?.trim();
  if (host) {
    const isLocal = host.startsWith("localhost") || host.includes(".localhost") || host.startsWith("127.0.0.1");
    const proto = (h.get("x-forwarded-proto") ?? (isLocal ? "http" : "https")).split(",")[0].trim();
    return `${proto}://${host}`.replace(/\/$/, "");
  }
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "http://localhost:3000";
}
