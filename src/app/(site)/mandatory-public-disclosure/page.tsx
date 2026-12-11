import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/site/PageHeader";
import { PrintButton } from "@/components/site/PrintButton";
import { getSettings, listDocuments, listResults } from "@/lib/data";
import { formatDate, formatPercent } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Mandatory Public Disclosure" };

function Section({ letter, title, children }: { letter: string; title: string; children: ReactNode }) {
  return (
    <section className="print-plain print-avoid-break rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-navy">
        {letter}. {title}
      </h2>
      <div className="mt-4 overflow-x-auto">{children}</div>
    </section>
  );
}

function InfoTable({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="bg-navy-soft text-navy">
        <tr>
          <th scope="col" className="w-12 px-3 py-2">
            S.No.
          </th>
          <th scope="col" className="px-3 py-2">
            Information
          </th>
          <th scope="col" className="px-3 py-2">
            Details
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, value], i) => (
          <tr key={label} className="border-t border-slate-200 align-top">
            <td className="px-3 py-2">{i + 1}</td>
            <td className="px-3 py-2 font-medium">{label}</td>
            <td className="px-3 py-2">{value === "" || value === null ? "-" : value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DocumentTable({
  docs,
  emptyText,
}: {
  docs: { id: string; title: string; fileUrl: string; issuedOn: Date | null; validUntil: Date | null }[];
  emptyText: string;
}) {
  if (docs.length === 0) return <p className="text-sm text-muted">{emptyText}</p>;
  return (
    <table className="w-full text-left text-sm">
      <thead className="bg-navy-soft text-navy">
        <tr>
          <th scope="col" className="w-12 px-3 py-2">
            S.No.
          </th>
          <th scope="col" className="px-3 py-2">
            Documents / Information
          </th>
          <th scope="col" className="px-3 py-2">
            Date
          </th>
          <th scope="col" className="px-3 py-2">
            Upload Documents
          </th>
        </tr>
      </thead>
      <tbody>
        {docs.map((doc, i) => (
          <tr key={doc.id} className="border-t border-slate-200 align-top">
            <td className="px-3 py-2">{i + 1}</td>
            <td className="px-3 py-2 font-medium">{doc.title}</td>
            <td className="whitespace-nowrap px-3 py-2">
              {doc.issuedOn ? formatDate(doc.issuedOn) : "-"}
              {doc.validUntil ? <span className="block text-xs text-muted">Valid till {formatDate(doc.validUntil)}</span> : null}
            </td>
            <td className="px-3 py-2">
              {doc.fileUrl ? (
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="print-url font-semibold text-navy underline"
                >
                  View / Download
                </a>
              ) : (
                <span className="text-muted">Not uploaded</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function DisclosurePage() {
  const [lang, s, documents, results] = await Promise.all([getLang(), getSettings(), listDocuments(), listResults()]);

  const certificates = documents.filter((d) => d.section === "CERTIFICATES");
  const academic = documents.filter((d) => d.section === "ACADEMIC");
  const lastYears = Array.from(new Set(results.map((r) => r.academicYear))).slice(0, 3);
  const recentResults = results.filter((r) => lastYears.includes(r.academicYear));
  const contact = [s.officePhone, s.principalPhone].filter(Boolean).join(" / ");

  return (
    <>
      <PageHeader title={t(lang, "disclosure_title")} intro={t(lang, "disclosure_intro")}>
        <div className="mt-5">
          <PrintButton label={t(lang, "print_save")} />
        </div>
      </PageHeader>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <p className="hidden text-center text-lg font-bold print:block">
          {s.schoolName} - Mandatory Public Disclosure
        </p>

        <Section letter="A" title="General Information">
          <InfoTable
            rows={[
              ["Name of the School", s.schoolName],
              ["Affiliation No. (if applicable)", s.affiliationNo],
              ["School Code (if applicable)", s.schoolCode],
              ["UDISE Code", s.udiseCode],
              ["Complete Address with PIN Code", `${s.address}${s.pinCode ? ` - ${s.pinCode}` : ""}`],
              [
                "Principal Name & Qualification",
                `${s.principalName}${s.principalQualification ? `, ${s.principalQualification}` : ""}`,
              ],
              ["School Email ID", s.email],
              ["Contact Details (Landline / Mobile)", contact],
            ]}
          />
        </Section>

        <Section letter="B" title="Documents and Information">
          <DocumentTable docs={certificates} emptyText={t(lang, "no_files")} />
        </Section>

        <Section letter="C" title="Results and Academics">
          <DocumentTable docs={academic} emptyText={t(lang, "no_files")} />
          <h3 className="mt-6 font-semibold text-ink">Result of the Board Examination (last 3 years)</h3>
          {recentResults.length > 0 ? (
            <table className="mt-3 w-full text-left text-sm">
              <thead className="bg-navy-soft text-navy">
                <tr>
                  <th scope="col" className="w-12 px-3 py-2">
                    S.No.
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Year
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Examination
                  </th>
                  <th scope="col" className="px-3 py-2">
                    No. of Registered Students
                  </th>
                  <th scope="col" className="px-3 py-2">
                    No. of Students Passed
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Pass Percentage
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Distinctions
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentResults.map((r, i) => (
                  <tr key={r.id} className="border-t border-slate-200">
                    <td className="px-3 py-2">{i + 1}</td>
                    <td className="px-3 py-2">{r.academicYear}</td>
                    <td className="px-3 py-2">{r.examLabel}</td>
                    <td className="px-3 py-2">{r.appeared}</td>
                    <td className="px-3 py-2">{r.passed}</td>
                    <td className="px-3 py-2">{formatPercent(r.passPercent)}</td>
                    <td className="px-3 py-2">{r.distinctions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-2 text-sm text-muted">{t(lang, "no_results_yet")}</p>
          )}
        </Section>

        <Section letter="D" title="Staff (Teaching)">
          <InfoTable
            rows={[
              ["Principal", `${s.principalName}${s.principalQualification ? `, ${s.principalQualification}` : ""}`],
              ["Total No. of Teachers", String(s.totalTeachers)],
              ["PGT", String(s.pgtCount)],
              ["TGT", String(s.tgtCount)],
              ["PRT", String(s.prtCount)],
              ["Teachers Section Ratio", s.teacherSectionRatio],
              ["Details of Special Educator", s.specialEducator],
              ["Details of Counsellor and Wellness Teacher", s.counsellor],
            ]}
          />
        </Section>

        <Section letter="E" title="School Infrastructure">
          <InfoTable
            rows={[
              ["Total Campus Area of the School (in sq. m.)", s.campusAreaSqm ? String(s.campusAreaSqm) : ""],
              ["No. and Size of the Classrooms (in sq. m.)", `${s.classroomsCount}${s.classroomSizeSqm ? ` (${s.classroomSizeSqm})` : ""}`],
              [
                "No. and Size of Laboratories including Computer Labs (in sq. m.)",
                `${s.labsCount}${s.labSizeSqm ? ` (${s.labSizeSqm})` : ""}`,
              ],
              ["Internet Facility (Y/N)", s.internetFacility ? "Yes" : "No"],
              ["No. of Girls Toilets", String(s.girlsToilets)],
              ["No. of Boys Toilets", String(s.boysToilets)],
              [
                "Link of YouTube Video of the Inspection of School Covering the Infrastructure",
                s.inspectionVideoUrl ? (
                  <a
                    href={s.inspectionVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="print-url break-all font-semibold text-navy underline"
                  >
                    Watch video
                  </a>
                ) : (
                  ""
                ),
              ],
            ]}
          />
        </Section>
      </div>
    </>
  );
}
