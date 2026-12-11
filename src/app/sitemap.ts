import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/site-url";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";

const PAGES = [
  "",
  "/about",
  "/admissions",
  "/notices",
  "/results",
  "/facilities",
  "/mandatory-public-disclosure",
  "/gallery",
  "/downloads",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [siteUrl, school] = await Promise.all([getBaseUrl(), getCurrentSchoolOrNull()]);
  if (!school || !isSchoolActiveAndValid(school)) return [];

  return PAGES.map((path): MetadataRoute.Sitemap[number] => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "/notices" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
