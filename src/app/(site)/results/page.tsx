import type { Metadata } from "next";
import { PageHeader, SectionTitle } from "@/components/site/PageHeader";
import { MediaImage } from "@/components/ui/MediaImage";
import { listResults, listToppers } from "@/lib/data";
import { formatPercent } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Academics & Board Results" };

export default async function ResultsPage() {
  const [lang, results, toppers] = await Promise.all([getLang(), listResults(), listToppers()]);

  return (
    <>
      <PageHeader title={t(lang, "results_title")} intro={t(lang, "results_intro")} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        <section aria-labelledby="board-results">
          <SectionTitle id="board-results">{t(lang, "board_results")}</SectionTitle>
          {results.length === 0 ? (
            <p className="mt-6 text-muted">{t(lang, "no_results_yet")}</p>
          ) : (
            <>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((r) => (
                  <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-semibold text-gold-dark">{r.academicYear}</p>
                    <p className="font-semibold text-ink">{r.examLabel}</p>
                    <p className="mt-3 text-4xl font-bold text-navy">{formatPercent(r.passPercent)}</p>
                    <p className="text-sm text-muted">{t(lang, "pass_percent")}</p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                      <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, r.passPercent)}%` }} />
                    </div>
                    <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                      <div>
                        <dt className="text-muted">{t(lang, "appeared")}</dt>
                        <dd className="font-bold">{r.appeared}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">{t(lang, "passed")}</dt>
                        <dd className="font-bold">{r.passed}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">{t(lang, "distinctions")}</dt>
                        <dd className="font-bold">{r.distinctions}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {toppers.length > 0 ? (
          <section aria-labelledby="toppers">
            <SectionTitle id="toppers">{t(lang, "our_toppers")}</SectionTitle>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {toppers.map((topper) => (
                <li key={topper.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white text-center shadow-sm">
                  <div className="relative aspect-square bg-navy-soft">
                    {topper.photoUrl ? (
                      <MediaImage
                        src={topper.photoUrl}
                        alt={topper.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold leading-tight text-ink">{topper.name}</p>
                    <p className="mt-1 text-2xl font-bold text-gold-dark">{formatPercent(topper.percentage)}</p>
                    <p className="text-xs text-muted">
                      {topper.examLabel} | {topper.academicYear}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
