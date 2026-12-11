import type { Metadata } from "next";
import { ClipboardCheck, Download } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHeader, SectionTitle } from "@/components/site/PageHeader";
import { pick } from "@/lib/constants";
import { ADMISSION_STEPS, AGE_CRITERIA, REQUIRED_DOCUMENTS } from "@/lib/content";
import { getSettings } from "@/lib/data";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Admissions" };

export default async function AdmissionsPage() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);

  return (
    <>
      <PageHeader
        title={`${t(lang, "admissions_title")} ${settings.admissionYear}`.trim()}
        intro={t(lang, "admissions_intro")}
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-12">
          <section aria-labelledby="process">
            <SectionTitle id="process">{t(lang, "admission_process")}</SectionTitle>
            <ol className="mt-6 space-y-4">
              {ADMISSION_STEPS.map((step, i) => (
                <li key={step.title.en} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{pick(lang, step.title)}</h3>
                    <p className="mt-1 text-sm text-muted">{pick(lang, step.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="age">
            <SectionTitle id="age">{t(lang, "age_criteria")}</SectionTitle>
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-soft text-navy">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      {t(lang, "class_col")}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      {t(lang, "min_age")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {AGE_CRITERIA.map((row) => (
                    <tr key={row.className.en} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium">{pick(lang, row.className)}</td>
                      <td className="px-4 py-3">{pick(lang, row.minAge)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted">{t(lang, "sample_note")}</p>
          </section>

          <section aria-labelledby="docs">
            <SectionTitle id="docs">{t(lang, "documents_required")}</SectionTitle>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {REQUIRED_DOCUMENTS.map((doc) => (
                <li key={doc.en} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <ClipboardCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-gold-dark" />
                  <span>{pick(lang, doc)}</span>
                </li>
              ))}
            </ul>
            {settings.admissionFormUrl ? (
              <a
                href={settings.admissionFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-navy px-5 font-semibold text-white hover:bg-navy-dark"
              >
                <Download aria-hidden="true" className="h-5 w-5" />
                {t(lang, "download_form")}
              </a>
            ) : null}
          </section>
        </div>

        <aside id="enquiry" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border-2 border-gold bg-white p-5 shadow-lg">
            <h2 className="text-xl font-bold text-navy">{t(lang, "enquiry_form")}</h2>
            <p className="mt-1 text-sm text-muted">{t(lang, "enquiry_intro")}</p>
            <div className="mt-5">
              <EnquiryForm lang={lang} schoolName={settings.schoolName} whatsappNumber={settings.whatsappNumber} />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
