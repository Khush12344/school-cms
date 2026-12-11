import Link from "next/link";
import type { Lang } from "@/lib/constants";
import type { Settings } from "@/lib/data";
import { t } from "@/lib/i18n";
import { boardLine } from "./board";
import { LangToggle } from "./LangToggle";
import { NAV_ITEMS } from "./nav";
import { SchoolLogo } from "./SchoolLogo";
import { DesktopNav, MobileNav } from "./SiteNav";

export function Header({ lang, settings }: { lang: Lang; settings: Settings }) {
  const items = NAV_ITEMS.map((item) => ({ href: item.href, label: t(lang, item.label) }));
  const name = lang === "kn" && settings.schoolNameKn ? settings.schoolNameKn : settings.schoolName;
  const board = boardLine(settings, lang);
  const cta = `${t(lang, "cta_admissions_open")}${settings.admissionYear ? ` ${settings.admissionYear}` : ""}`;

  return (
    <>
      <div className="no-print bg-navy text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5">
          <p className="truncate text-xs sm:text-sm">{board}</p>
          <LangToggle lang={lang} className="shrink-0" />
        </div>
      </div>
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-3">
            <SchoolLogo src={settings.logoUrl} name={settings.schoolName} size={48} />
            <span className="min-w-0">
              <span className="block truncate text-base font-bold leading-tight text-navy sm:text-lg">{name}</span>
              {settings.tagline ? (
                <span className="hidden truncate text-xs text-muted sm:block">
                  {lang === "kn" && settings.taglineKn ? settings.taglineKn : settings.tagline}
                </span>
              ) : null}
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admissions#enquiry"
              className="hidden shrink-0 whitespace-nowrap rounded-lg bg-gold-dark px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-gold-dark/90 sm:inline-block"
            >
              {cta}
            </Link>
            <MobileNav
              items={items}
              menuLabel={t(lang, "menu")}
              closeLabel={t(lang, "close")}
              ctaHref="/admissions#enquiry"
              ctaLabel={cta}
            />
          </div>
        </div>
        <div className="hidden border-t border-slate-100 bg-slate-50/70 lg:block">
          <div className="mx-auto max-w-7xl px-4">
            <DesktopNav items={items} />
          </div>
        </div>
      </header>
    </>
  );
}
