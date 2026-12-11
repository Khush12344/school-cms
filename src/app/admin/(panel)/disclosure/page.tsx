import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import type { DisclosureDocument, TransferCertificate } from "@prisma/client";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Field } from "@/components/admin/Field";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { card, checkbox, checkboxRow } from "@/components/admin/styles";
import { getSettings, listDocuments, searchTransferCertificates } from "@/lib/data";
import { toDateInput } from "@/lib/format";
import {
  deleteDocument,
  deleteTransferCertificate,
  saveDocument,
  saveTransferCertificate,
} from "@/server/actions/documents";
import { saveSettings } from "@/server/actions/settings";

export const metadata = { title: "Mandatory Disclosure" };

const TABS = [
  { key: "a", label: "A. General" },
  { key: "b", label: "B. Documents" },
  { key: "c", label: "C. Academics" },
  { key: "d", label: "D. Staff" },
  { key: "e", label: "E. Infrastructure" },
  { key: "downloads", label: "Downloads & TC" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

type Props = { searchParams: Promise<{ tab?: string; msg?: string }> };

function DocumentForm({
  doc,
  section,
  returnTo,
}: {
  doc?: DisclosureDocument;
  section: "CERTIFICATES" | "ACADEMIC" | "GENERAL";
  returnTo: string;
}) {
  const prefix = doc?.id ?? `new-${section}`;
  return (
    <form action={saveDocument} className="space-y-4">
      {doc ? <input type="hidden" name="id" value={doc.id} /> : null}
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <Field idPrefix={prefix} name="title" label="Document name" defaultValue={doc?.title ?? ""} required />
      <FileUploadField
        name="fileUrl"
        label="PDF file (or a clear photo)"
        folder="documents"
        accept="image-or-pdf"
        defaultUrl={doc?.fileUrl ?? ""}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field idPrefix={prefix} name="issuedOn" label="Issued on" type="date" defaultValue={toDateInput(doc?.issuedOn ?? null)} />
        {section === "CERTIFICATES" ? (
          <Field
            idPrefix={prefix}
            name="validUntil"
            label="Valid until (optional)"
            type="date"
            defaultValue={toDateInput(doc?.validUntil ?? null)}
          />
        ) : null}
        <Field idPrefix={prefix} name="sortOrder" label="Display order" type="number" defaultValue={doc?.sortOrder ?? 0} />
      </div>
      {section === "ACADEMIC" ? (
        <label className={checkboxRow}>
          <input type="checkbox" name="showInDownloads" defaultChecked={doc?.showInDownloads ?? false} className={checkbox} />
          Also show on the public Downloads page
        </label>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <SubmitButton>{doc ? "Save" : "Add document"}</SubmitButton>
        {doc ? (
          <ConfirmButton formAction={deleteDocument} message={`Delete "${doc.title}"?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmButton>
        ) : null}
      </div>
    </form>
  );
}

function DocumentSection({
  title,
  intro,
  docs,
  section,
  returnTo,
}: {
  title: string;
  intro: string;
  docs: DisclosureDocument[];
  section: "CERTIFICATES" | "ACADEMIC" | "GENERAL";
  returnTo: string;
}) {
  return (
    <div className="space-y-4">
      <div className={card}>
        <h2 className="text-lg font-bold text-navy">{title}</h2>
        <p className="mt-1 text-sm text-muted">{intro}</p>
      </div>
      {docs.map((doc) => (
        <div key={doc.id} className={card}>
          <DocumentForm doc={doc} section={section} returnTo={returnTo} />
        </div>
      ))}
      <details className={card}>
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
          <Plus aria-hidden="true" className="h-5 w-5" />
          Add a new document
        </summary>
        <div className="mt-4">
          <DocumentForm section={section} returnTo={returnTo} />
        </div>
      </details>
    </div>
  );
}

function TcForm({ tc, returnTo }: { tc?: TransferCertificate; returnTo: string }) {
  const prefix = tc?.id ?? "new-tc";
  return (
    <form action={saveTransferCertificate} className="space-y-4">
      {tc ? <input type="hidden" name="id" value={tc.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field idPrefix={prefix} name="tcNumber" label="TC number" defaultValue={tc?.tcNumber ?? ""} required />
        <Field idPrefix={prefix} name="studentName" label="Student name" defaultValue={tc?.studentName ?? ""} required />
        <Field idPrefix={prefix} name="admissionNo" label="Admission no." defaultValue={tc?.admissionNo ?? ""} />
        <Field idPrefix={prefix} name="className" label="Class at leaving" defaultValue={tc?.className ?? ""} />
        <Field
          idPrefix={prefix}
          name="issuedOn"
          label="Issued on"
          type="date"
          defaultValue={toDateInput(tc?.issuedOn ?? null)}
          required
        />
      </div>
      <FileUploadField name="fileUrl" label="TC copy (optional)" folder="tc" accept="image-or-pdf" defaultUrl={tc?.fileUrl ?? ""} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton>{tc ? "Save" : "Add TC"}</SubmitButton>
        {tc ? (
          <ConfirmButton formAction={deleteTransferCertificate} message={`Delete TC ${tc.tcNumber}?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmButton>
        ) : null}
      </div>
    </form>
  );
}

export default async function AdminDisclosurePage({ searchParams }: Props) {
  const params = await searchParams;
  const tab: TabKey = TABS.some((t) => t.key === params.tab) ? (params.tab as TabKey) : "a";
  const returnTo = `/admin/disclosure?tab=${tab}`;
  const [s, documents, tcs] = await Promise.all([
    getSettings(),
    listDocuments(),
    tab === "downloads" ? searchTransferCertificates("", 500) : Promise.resolve([] as TransferCertificate[]),
  ]);

  return (
    <>
      <AdminPageTitle
        title="Mandatory Disclosure & Documents"
        intro="Matches sections A to E of the public disclosure page. Upload or replace PDFs any time."
      />
      <Flash msg={params.msg} />

      <nav aria-label="Disclosure sections" className="-mx-4 mb-5 overflow-x-auto px-4">
        <ul className="flex gap-2">
          {TABS.map((t) => (
            <li key={t.key} className="shrink-0">
              <Link
                href={`/admin/disclosure?tab=${t.key}`}
                aria-current={t.key === tab ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 ${
                  t.key === tab ? "bg-navy text-white ring-navy" : "bg-white text-ink ring-slate-300 hover:bg-navy-soft"
                }`}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tab === "a" ? (
        <form action={saveSettings} className={`${card} space-y-4`}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <h2 className="text-lg font-bold text-navy">A. General Information</h2>
          <Field name="schoolName" label="Name of the school" defaultValue={s.schoolName} required />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field name="affiliationNo" label="Affiliation no." defaultValue={s.affiliationNo} />
            <Field name="schoolCode" label="School code" defaultValue={s.schoolCode} />
            <Field name="udiseCode" label="UDISE code" defaultValue={s.udiseCode} />
          </div>
          <Field name="address" label="Complete address" defaultValue={s.address} />
          <Field name="pinCode" label="PIN code" defaultValue={s.pinCode} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="principalName" label="Principal name" defaultValue={s.principalName} />
            <Field name="principalQualification" label="Principal qualification" defaultValue={s.principalQualification} />
            <Field name="email" label="School email" type="email" defaultValue={s.email} />
            <Field name="officePhone" label="Office phone" type="tel" defaultValue={s.officePhone} />
            <Field name="principalPhone" label="Principal phone" type="tel" defaultValue={s.principalPhone} />
          </div>
          <SubmitButton>Save section A</SubmitButton>
        </form>
      ) : null}

      {tab === "b" ? (
        <DocumentSection
          title="B. Documents and Information"
          intro="Affiliation letter, society registration, NOC, RTE recognition, building safety, fire safety, DEO certificate, water / health / sanitation certificates."
          docs={documents.filter((d) => d.section === "CERTIFICATES")}
          section="CERTIFICATES"
          returnTo={returnTo}
        />
      ) : null}

      {tab === "c" ? (
        <DocumentSection
          title="C. Results and Academics"
          intro="Fee structure, academic calendar, SMC and PTA member lists. Board results are edited under Results."
          docs={documents.filter((d) => d.section === "ACADEMIC")}
          section="ACADEMIC"
          returnTo={returnTo}
        />
      ) : null}

      {tab === "d" ? (
        <form action={saveSettings} className={`${card} space-y-4`}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <h2 className="text-lg font-bold text-navy">D. Staff (Teaching)</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field name="totalTeachers" label="Total teachers" type="number" defaultValue={s.totalTeachers} />
            <Field name="pgtCount" label="PGT" type="number" defaultValue={s.pgtCount} />
            <Field name="tgtCount" label="TGT" type="number" defaultValue={s.tgtCount} />
            <Field name="prtCount" label="PRT" type="number" defaultValue={s.prtCount} />
          </div>
          <Field name="teacherSectionRatio" label="Teacher : section ratio" defaultValue={s.teacherSectionRatio} placeholder="1.5 : 1" />
          <Field name="specialEducator" label="Special educator details" defaultValue={s.specialEducator} />
          <Field name="counsellor" label="Counsellor and wellness teacher details" defaultValue={s.counsellor} />
          <SubmitButton>Save section D</SubmitButton>
        </form>
      ) : null}

      {tab === "e" ? (
        <form action={saveSettings} className={`${card} space-y-4`}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <input type="hidden" name="__bools" value="internetFacility" />
          <h2 className="text-lg font-bold text-navy">E. School Infrastructure</h2>
          <Field name="campusAreaSqm" label="Total campus area (sq. m.)" type="number" defaultValue={s.campusAreaSqm} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field name="classroomsCount" label="Number of classrooms" type="number" defaultValue={s.classroomsCount} />
            <Field name="classroomSizeSqm" label="Classroom size" defaultValue={s.classroomSizeSqm} placeholder="48 sq. m. each" />
            <Field name="labsCount" label="Number of labs (incl. computer)" type="number" defaultValue={s.labsCount} />
            <Field name="labSizeSqm" label="Lab sizes" defaultValue={s.labSizeSqm} />
            <Field name="girlsToilets" label="Girls toilets" type="number" defaultValue={s.girlsToilets} />
            <Field name="boysToilets" label="Boys toilets" type="number" defaultValue={s.boysToilets} />
          </div>
          <label className={checkboxRow}>
            <input type="checkbox" name="internetFacility" defaultChecked={s.internetFacility} className={checkbox} />
            Internet facility available
          </label>
          <Field
            name="inspectionVideoUrl"
            label="YouTube link of inspection video"
            type="url"
            defaultValue={s.inspectionVideoUrl}
            placeholder="https://youtu.be/..."
          />
          <SubmitButton>Save section E</SubmitButton>
        </form>
      ) : null}

      {tab === "downloads" ? (
        <div className="space-y-8">
          <DocumentSection
            title="Downloads page files"
            intro="Book and uniform list and other general files. Fee structure and calendar can be shown here from tab C."
            docs={documents.filter((d) => d.section === "GENERAL")}
            section="GENERAL"
            returnTo={returnTo}
          />
          <div className="space-y-4">
            <div className={card}>
              <h2 className="text-lg font-bold text-navy">Transfer Certificates issued ({tcs.length})</h2>
              <p className="mt-1 text-sm text-muted">Parents can search this list on the Downloads page.</p>
            </div>
            <details className={card} open={tcs.length === 0}>
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
                <Plus aria-hidden="true" className="h-5 w-5" />
                Add a TC
              </summary>
              <div className="mt-4">
                <TcForm returnTo={returnTo} />
              </div>
            </details>
            {tcs.map((tc) => (
              <details key={tc.id} className={card}>
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-2 font-semibold">
                  <span className="text-navy">{tc.tcNumber}</span>
                  <span>{tc.studentName}</span>
                  <span className="text-sm text-muted">({tc.className})</span>
                </summary>
                <div className="mt-4">
                  <TcForm tc={tc} returnTo={returnTo} />
                </div>
              </details>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
