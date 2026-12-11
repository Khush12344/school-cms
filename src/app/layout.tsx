import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Noto_Sans_Kannada } from "next/font/google";
import { getSettings } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { getBaseUrl } from "@/lib/site-url";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";
import "./globals.css";

// Every page reads the request host, database/cache, and language cookie at request time.
export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-kannada",
});

export async function generateMetadata(): Promise<Metadata> {
  const [siteUrl, school] = await Promise.all([getBaseUrl(), getCurrentSchoolOrNull()]);

  if (!school) {
    return {
      metadataBase: new URL(siteUrl),
      title: { default: "School CMS", template: "%s | School CMS" },
    };
  }

  if (!isSchoolActiveAndValid(school)) {
    return {
      metadataBase: new URL(siteUrl),
      title: { default: "Account Renewal Pending", template: `%s | ${school.name}` },
      robots: { index: false, follow: false },
    };
  }

  const settings = await getSettings(school.id);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: settings.schoolName, template: `%s | ${settings.schoolName}` },
    description: settings.tagline || `${settings.schoolName} - admissions, notices, results and contact details.`,
    icons: settings.logoUrl ? { icon: settings.logoUrl } : undefined,
    openGraph: {
      title: settings.schoolName,
      description: settings.tagline,
      images: settings.heroImageUrl && !settings.heroImageUrl.endsWith(".svg") ? [settings.heroImageUrl] : undefined,
      locale: "en_IN",
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "kn" ? "kn-IN" : "en-IN"} className={`${inter.variable} ${notoKannada.variable}`}>
      <body className="min-h-screen bg-surface font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
