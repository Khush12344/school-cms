import type { Metadata } from "next";
import { FacilityGrid } from "@/components/site/FacilityGrid";
import { boardLine } from "@/components/site/board";
import { PageHeader, SectionTitle } from "@/components/site/PageHeader";
import { MediaImage } from "@/components/ui/MediaImage";
import { getSettings, getTrustCounters } from "@/lib/data";
import { formatPercent } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "About Our School" };

export default async function AboutPage() {
  const [lang, s, counters] = await Promise.all([getLang(), getSettings(), getTrustCounters()]);
  const name = lang === "kn" && s.schoolNameKn ? s.schoolNameKn : s.schoolName;
  const tagline = lang === "kn" && s.taglineKn ? s.taglineKn : s.tagline;

  const facts = [
    { label: t(lang, "established"), value: String(s.establishedYear) },
    { label: t(lang, "board"), value: s.boardType === "CBSE" ? "CBSE" : t(lang, "state_board") },
    { label: t(lang, "counter_faculty"), value: String(s.facultyCount) },
    { label: t(lang, "counter_pass"), value: counters.passPercent !== null ? formatPercent(counters.passPercent) : "-" },
    { label: t(lang, "counter_routes"), value: String(counters.routes) },
  ];

  return (
    <>
      <PageHeader title={t(lang, "about_title")} intro={tagline || name} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        <section className="grid gap-6 md:grid-cols-[1fr_320px]">
          <div>
            <h2 className="text-2xl font-bold text-navy">{name}</h2>
            <p className="mt-2 text-sm text-muted">{boardLine(s, lang)}</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((fact) => (
                <li key={fact.label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-2xl font-bold text-navy">{fact.value}</p>
                  <p className="text-sm text-muted">{fact.label}</p>
                </li>
              ))}
            </ul>
          </div>
          {s.heroImageUrl ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-200">
              <MediaImage src={s.heroImageUrl} alt={name} fill sizes="(max-width: 768px) 100vw, 320px" className="object-cover" />
            </div>
          ) : null}
        </section>

        {s.principalMessage ? (
          <section aria-labelledby="principal" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <SectionTitle id="principal">{t(lang, "principal_message")}</SectionTitle>
            <div className="mt-5 grid gap-6 md:grid-cols-[200px_1fr]">
              <div>
                <div className="relative mx-auto aspect-square w-44 overflow-hidden rounded-full bg-navy-soft">
                  {s.principalPhotoUrl ? (
                    <MediaImage src={s.principalPhotoUrl} alt={s.principalName} fill sizes="176px" className="object-cover" />
                  ) : null}
                </div>
                <p className="mt-3 text-center font-semibold text-navy">{s.principalName}</p>
                <p className="text-center text-sm text-muted">{s.principalQualification}</p>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-ink">{s.principalMessage}</p>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="facilities">
          <SectionTitle id="facilities">{t(lang, "why_parents")}</SectionTitle>
          <div className="mt-6">
            <FacilityGrid lang={lang} />
          </div>
        </section>
      </div>
    </>
  );
}
