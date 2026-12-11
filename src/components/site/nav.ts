import type { DictKey } from "@/lib/i18n";

export const NAV_ITEMS: ReadonlyArray<{ href: string; label: DictKey }> = [
  { href: "/", label: "nav_home" },
  { href: "/about", label: "nav_about" },
  { href: "/results", label: "nav_results" },
  { href: "/notices", label: "nav_notices" },
  { href: "/facilities", label: "nav_facilities" },
  { href: "/mandatory-public-disclosure", label: "nav_disclosure" },
  { href: "/gallery", label: "nav_gallery" },
  { href: "/downloads", label: "nav_downloads" },
  { href: "/contact", label: "nav_contact" },
];
