import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Lang } from "@/lib/constants";
import type { Settings } from "@/lib/data";
import { telLink } from "@/lib/format";
import { t } from "@/lib/i18n";
import { boardLine } from "./board";
import { NAV_ITEMS } from "./nav";

export function Footer({ lang, settings }: { lang: Lang; settings: Settings }) {
  const year = new Date().getFullYear();
  const name = lang === "kn" && settings.schoolNameKn ? settings.schoolNameKn : settings.schoolName;
  return (
    <footer className="no-print mt-16 bg-navy-dark text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">{name}</p>
          <p className="mt-2 text-sm text-slate-300">{boardLine(settings, lang)}</p>
          <Link
            href="/admissions#enquiry"
            className="mt-5 inline-block rounded-lg bg-gold-dark px-4 py-2.5 text-sm font-bold text-white hover:bg-gold-dark/90"
          >
            {t(lang, "cta_admissions_open")}
          </Link>
        </div>
        <div>
          <p className="font-semibold text-white">{t(lang, "quick_links")}</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white hover:underline">
                  {t(lang, item.label)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admissions" className="hover:text-white hover:underline">
                {t(lang, "nav_admissions")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">{t(lang, "reach_us")}</p>
          <ul className="mt-3 space-y-3 text-sm">
            {settings.address ? (
              <li className="flex gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  {settings.address}
                  {settings.pinCode ? ` - ${settings.pinCode}` : ""}
                </span>
              </li>
            ) : null}
            {settings.officePhone ? (
              <li className="flex gap-2">
                <Phone aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={telLink(settings.officePhone)} className="hover:text-white hover:underline">
                  {settings.officePhone}
                </a>
              </li>
            ) : null}
            {settings.email ? (
              <li className="flex gap-2">
                <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-white hover:underline">
                  {settings.email}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <p>
            &copy; {year} {settings.schoolName}. {t(lang, "rights")}
          </p>
          <Link href="/admin/login" className="hover:text-white hover:underline">
            {t(lang, "admin_login")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
