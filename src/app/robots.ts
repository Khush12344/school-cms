import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/site-url";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = await getBaseUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/superadmin", "/api"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
