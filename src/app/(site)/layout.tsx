import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { PosterModal } from "@/components/site/PosterModal";
import { Ticker } from "@/components/site/Ticker";
import { getActivePoster, getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const school = await getCurrentSchoolOrNull();
  if (!school) notFound();
  if (!isSchoolActiveAndValid(school)) redirect("/suspended");

  const [lang, settings, poster] = await Promise.all([
    getLang(),
    getSettings(school.id),
    getActivePoster(school.id),
  ]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-navy"
      >
        {t(lang, "skip_to_content")}
      </a>
      {settings.tickerEnabled && settings.tickerText ? (
        <Ticker text={settings.tickerText} label={t(lang, "announcement")} />
      ) : null}
      <Header lang={lang} settings={settings} />
      <main id="main" className="pb-20 md:pb-0">
        {children}
      </main>
      <Footer lang={lang} settings={settings} />
      <MobileActionBar
        lang={lang}
        officePhone={settings.officePhone}
        whatsappNumber={settings.whatsappNumber}
        schoolName={settings.schoolName}
      />
      {poster ? (
        <PosterModal
          version={`${poster.id}-${poster.updatedAt.getTime()}`}
          title={poster.title}
          imageUrl={poster.imageUrl}
          ctaText={poster.ctaText || t(lang, "apply_online")}
          whatsappHref={
            settings.whatsappNumber
              ? whatsappLink(settings.whatsappNumber, `Hello ${settings.schoolName}, I saw "${poster.title}". Please share details.`)
              : null
          }
          whatsappLabel={t(lang, "enquire_whatsapp")}
          closeLabel={t(lang, "close")}
        />
      ) : null}
    </>
  );
}
