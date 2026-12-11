import Link from "next/link";
import { ArrowRight, Award, Bus, GraduationCap, MessageCircle, Phone, Users } from "lucide-react";
import { FacilityGrid } from "@/components/site/FacilityGrid";
import { NoticeCard } from "@/components/site/NoticeCard";
import { SectionTitle } from "@/components/site/PageHeader";
import { MediaImage } from "@/components/ui/MediaImage";
import { ALBUM_CATEGORY_LABELS, pick } from "@/lib/constants";
import {
  albumCover,
  getSettings,
  getTrustCounters,
  listAlbums,
  listNotices,
  listResults,
  listToppers,
} from "@/lib/data";
import { formatPercent, telLink, whatsappLink } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getBaseUrl } from "@/lib/site-url";

export default async function HomePage() {
  const [lang, settings, counters, notices, results, toppers, albums, baseUrl] = await Promise.all([
    getLang(),
    getSettings(),
    getTrustCounters(),
    listNotices({ take: 6 }),
    listResults(3),
    listToppers(3),
    listAlbums(),
    getBaseUrl(),
  ]);

  const headline = (lang === "kn" && settings.heroHeadlineKn) || settings.heroHeadline || settings.schoolName;
  const subheadline = (lang === "kn" && settings.heroSubheadlineKn) || settings.heroSubheadline;
  const counterItems = [
    { icon: Award, value: counters.years > 0 ? `${counters.years}+` : "-", label: t(lang, "counter_years") },
    {
      icon: GraduationCap,
      value: counters.passPercent !== null ? formatPercent(counters.passPercent) : "-",
      label: t(lang, "counter_pass"),
    },
    { icon: Users, value: counters.faculty > 0 ? `${counters.faculty}+` : "-", label: t(lang, "counter_faculty") },
    { icon: Bus, value: String(counters.routes), label: t(lang, "counter_routes") },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        {settings.heroImageUrl ? (
          <MediaImage
            src={settings.heroImageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-35"
          />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-dark/60 to-navy/90" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:pt-16">
          <p className="inline-block rounded-full bg-gold-dark px-3 py-1 text-xs font-bold uppercase tracking-wide">
            {t(lang, "cta_admissions_open")} {settings.admissionYear}
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{headline}</h1>
          {subheadline ? <p className="mt-4 max-w-2xl text-base text-slate-100 sm:text-lg">{subheadline}</p> : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/admissions#enquiry"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gold-dark px-5 font-bold text-white hover:bg-gold-dark/90"
            >
              {t(lang, "enquire_now")}
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
            {settings.officePhone ? (
              <a
                href={telLink(settings.officePhone)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 font-bold text-navy hover:bg-navy-soft"
              >
                <Phone aria-hidden="true" className="h-5 w-5" />
                {t(lang, "call_office")}
              </a>
            ) : null}
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {counterItems.map((item) => (
              <li key={item.label} className="rounded-xl bg-white/10 p-4 ring-1 ring-white/20">
                <item.icon aria-hidden="true" className="h-6 w-6 text-gold" />
                <p className="mt-2 text-2xl font-bold sm:text-3xl">{item.value}</p>
                <p className="text-sm text-slate-200">{item.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Notices */}
      <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="home-notices">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle id="home-notices">{t(lang, "latest_notices")}</SectionTitle>
          <Link href="/notices" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
            {t(lang, "view_all_notices")}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        {notices.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} lang={lang} baseUrl={baseUrl} compact />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-muted">{t(lang, "no_notices")}</p>
        )}
      </section>

      {/* Results strip */}
      {results.length > 0 || toppers.length > 0 ? (
        <section className="bg-white py-12" aria-labelledby="home-results">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <SectionTitle id="home-results">{t(lang, "board_results")}</SectionTitle>
              <Link href="/results" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
                {t(lang, "view_results")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <ul className="grid gap-3 sm:grid-cols-3">
                {results.map((result) => (
                  <li key={result.id} className="rounded-xl bg-navy p-4 text-white">
                    <p className="text-sm text-slate-200">
                      {result.examLabel} - {result.academicYear}
                    </p>
                    <p className="mt-1 text-3xl font-bold">{formatPercent(result.passPercent)}</p>
                    <p className="text-sm text-slate-200">
                      {result.distinctions} {t(lang, "distinctions")}
                    </p>
                  </li>
                ))}
              </ul>
              <ul className="grid grid-cols-3 gap-3">
                {toppers.map((topper) => (
                  <li key={topper.id} className="rounded-xl border border-slate-200 p-3 text-center">
                    <div className="relative mx-auto aspect-square w-full max-w-24 overflow-hidden rounded-full bg-navy-soft">
                      {topper.photoUrl ? (
                        <MediaImage src={topper.photoUrl} alt={topper.name} fill sizes="96px" className="object-cover" />
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-tight">{topper.name}</p>
                    <p className="text-lg font-bold text-gold-dark">{formatPercent(topper.percentage)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* Principal message */}
      {settings.principalMessage ? (
        <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="home-principal">
          <div className="grid items-center gap-6 rounded-2xl bg-navy-soft p-6 md:grid-cols-[180px_1fr]">
            <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-full bg-white">
              {settings.principalPhotoUrl ? (
                <MediaImage
                  src={settings.principalPhotoUrl}
                  alt={settings.principalName}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div>
              <SectionTitle id="home-principal">{t(lang, "principal_message")}</SectionTitle>
              <p className="mt-3 line-clamp-5 whitespace-pre-line text-ink">{settings.principalMessage}</p>
              <p className="mt-3 font-semibold text-navy">
                {settings.principalName}
                {settings.principalQualification ? (
                  <span className="font-normal text-muted">, {settings.principalQualification}</span>
                ) : null}
              </p>
              <Link href="/about" className="mt-2 inline-flex items-center gap-1 font-semibold text-navy hover:underline">
                {t(lang, "read_more")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Facilities */}
      <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="home-facilities">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionTitle id="home-facilities">{t(lang, "why_parents")}</SectionTitle>
          <Link href="/facilities" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
            {t(lang, "view_facilities")}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6">
          <FacilityGrid lang={lang} limit={5} />
        </div>
      </section>

      {/* Gallery preview */}
      {albums.length > 0 ? (
        <section className="bg-white py-12" aria-labelledby="home-gallery">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <SectionTitle id="home-gallery">{t(lang, "gallery_preview")}</SectionTitle>
              <Link href="/gallery" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
                {t(lang, "view_gallery")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {albums.slice(0, 4).map((album) => (
                <li key={album.id}>
                  <Link href={`/gallery/${album.id}`} className="group block overflow-hidden rounded-xl border border-slate-200">
                    <div className="relative aspect-[4/3] bg-slate-200">
                      {albumCover(album) ? (
                        <MediaImage
                          src={albumCover(album)}
                          alt={album.title}
                          fill
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-opacity group-hover:opacity-90"
                        />
                      ) : null}
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-semibold uppercase text-gold-dark">
                        {pick(lang, ALBUM_CATEGORY_LABELS[album.category])}
                      </p>
                      <p className="font-semibold leading-snug text-ink">{album.title}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Admission band */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-gold-soft p-6 ring-1 ring-gold/40 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink">
              {t(lang, "admission_band_title")} {settings.admissionYear}
            </h2>
            <p className="mt-1 text-ink">{t(lang, "admission_band_text")}</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Link
              href="/admissions#enquiry"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-gold-dark px-5 font-bold text-white hover:bg-gold-dark/90"
            >
              {t(lang, "enquire_now")}
            </Link>
            {settings.whatsappNumber ? (
              <a
                href={whatsappLink(settings.whatsappNumber, `Hello ${settings.schoolName}, I would like to know about admissions.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-5 font-bold text-white"
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" />
                {t(lang, "enquire_whatsapp")}
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
