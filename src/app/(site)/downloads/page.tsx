import type { Metadata } from "next";
import { Download, FileText, Search } from "lucide-react";
import { PageHeader, SectionTitle } from "@/components/site/PageHeader";
import { listDownloads, searchTransferCertificates } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Downloads & Transfer Certificates" };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function DownloadsPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q ?? "").slice(0, 80);
  const [lang, files, certificates] = await Promise.all([
    getLang(),
    listDownloads(),
    searchTransferCertificates(query, query ? 100 : 25),
  ]);

  return (
    <>
      <PageHeader title={t(lang, "downloads_title")} intro={t(lang, "downloads_intro")} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        <section aria-labelledby="files">
          <SectionTitle id="files">{t(lang, "download")}</SectionTitle>
          {files.length === 0 ? (
            <p className="mt-6 text-muted">{t(lang, "no_files")}</p>
          ) : (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((file) => (
                <li key={file.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <FileText aria-hidden="true" className="h-8 w-8 shrink-0 text-navy" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug text-ink">{file.title}</p>
                    <p className="text-xs text-muted">{formatDate(file.updatedAt, lang)}</p>
                  </div>
                  <a
                    href={file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg bg-navy px-3 text-sm font-semibold text-white hover:bg-navy-dark"
                  >
                    <Download aria-hidden="true" className="h-4 w-4" />
                    {t(lang, "download")}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="tc">
          <SectionTitle id="tc">{t(lang, "tc_title")}</SectionTitle>
          <form method="get" action="/downloads#tc" role="search" className="mt-6 flex max-w-xl gap-2">
            <label htmlFor="q" className="sr-only">
              {t(lang, "tc_search_placeholder")}
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              placeholder={t(lang, "tc_search_placeholder")}
              className="min-h-12 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-navy px-4 font-semibold text-white hover:bg-navy-dark"
            >
              <Search aria-hidden="true" className="h-5 w-5" />
              <span className="hidden sm:inline">{t(lang, "search")}</span>
            </button>
          </form>

          {certificates.length === 0 ? (
            <p className="mt-6 text-muted">{t(lang, "no_matches")}</p>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-soft text-navy">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      {t(lang, "tc_number")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t(lang, "student_name")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t(lang, "class_col")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      {t(lang, "issued_on")}
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">{t(lang, "view")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((tc) => (
                    <tr key={tc.id} className="border-t border-slate-200">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold">{tc.tcNumber}</td>
                      <td className="px-4 py-3">{tc.studentName}</td>
                      <td className="px-4 py-3">{tc.className}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatDate(tc.issuedOn, lang)}</td>
                      <td className="px-4 py-3">
                        {tc.fileUrl ? (
                          <a
                            href={tc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-navy underline"
                          >
                            {t(lang, "view")}
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
