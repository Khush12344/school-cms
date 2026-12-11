import { Plus, Trash2 } from "lucide-react";
import type { BoardResult, Topper } from "@prisma/client";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Field } from "@/components/admin/Field";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { card } from "@/components/admin/styles";
import { listResults, listToppers } from "@/lib/data";
import { formatPercent } from "@/lib/format";
import { deleteResult, deleteTopper, saveResult, saveTopper } from "@/server/actions/academics";

export const metadata = { title: "Results & Toppers" };

type Props = { searchParams: Promise<{ msg?: string }> };

function ResultForm({ result }: { result?: BoardResult }) {
  const p = result?.id ?? "new-result";
  return (
    <form action={saveResult} className="space-y-3">
      {result ? <input type="hidden" name="id" value={result.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field idPrefix={p} name="academicYear" label="Year" defaultValue={result?.academicYear ?? ""} placeholder="2025-26" required />
        <Field
          idPrefix={p}
          name="examLabel"
          label="Exam"
          defaultValue={result?.examLabel ?? ""}
          placeholder="Class 10 (CBSE) / SSLC / 2nd PUC"
          required
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field idPrefix={p} name="appeared" label="Appeared" type="number" defaultValue={result?.appeared ?? ""} />
        <Field idPrefix={p} name="passed" label="Passed" type="number" defaultValue={result?.passed ?? ""} />
        <Field idPrefix={p} name="distinctions" label="Distinctions" type="number" defaultValue={result?.distinctions ?? ""} />
      </div>
      {result ? <p className="text-sm text-muted">Pass percentage: {formatPercent(result.passPercent)} (worked out automatically)</p> : null}
      <div className="flex flex-wrap gap-2">
        <SubmitButton>{result ? "Save" : "Add result"}</SubmitButton>
        {result ? (
          <ConfirmButton formAction={deleteResult} message={`Delete the ${result.academicYear} ${result.examLabel} result?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmButton>
        ) : null}
      </div>
    </form>
  );
}

function TopperForm({ topper }: { topper?: Topper }) {
  const p = topper?.id ?? "new-topper";
  return (
    <form action={saveTopper} className="space-y-3">
      {topper ? <input type="hidden" name="id" value={topper.id} /> : null}
      <Field idPrefix={p} name="name" label="Student name" defaultValue={topper?.name ?? ""} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field idPrefix={p} name="examLabel" label="Exam" defaultValue={topper?.examLabel ?? ""} placeholder="Class 10 (CBSE)" />
        <Field idPrefix={p} name="academicYear" label="Year" defaultValue={topper?.academicYear ?? ""} placeholder="2025-26" />
        <Field idPrefix={p} name="percentage" label="Percentage" type="number" defaultValue={topper?.percentage ?? ""} />
        <Field idPrefix={p} name="sortOrder" label="Display order" type="number" defaultValue={topper?.sortOrder ?? 0} />
      </div>
      <FileUploadField name="photoUrl" label="Photo" folder="toppers" accept="image" defaultUrl={topper?.photoUrl ?? ""} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton>{topper ? "Save" : "Add topper"}</SubmitButton>
        {topper ? (
          <ConfirmButton formAction={deleteTopper} message={`Delete ${topper.name}?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmButton>
        ) : null}
      </div>
    </form>
  );
}

export default async function AcademicsPage({ searchParams }: Props) {
  const { msg } = await searchParams;
  const [results, toppers] = await Promise.all([listResults(), listToppers()]);

  return (
    <>
      <AdminPageTitle title="Board Results & Toppers" intro="Pass percentage, distinctions and topper photo cards shown on the Results page." />
      <Flash msg={msg} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-navy">Year-wise results</h2>
        <details className={card} open={results.length === 0}>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
            <Plus aria-hidden="true" className="h-5 w-5" />
            Add a result
          </summary>
          <div className="mt-4">
            <ResultForm />
          </div>
        </details>
        {results.map((r) => (
          <div key={r.id} className={card}>
            <ResultForm result={r} />
          </div>
        ))}
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-lg font-bold text-navy">Toppers</h2>
        <details className={card} open={toppers.length === 0}>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
            <Plus aria-hidden="true" className="h-5 w-5" />
            Add a topper
          </summary>
          <div className="mt-4">
            <TopperForm />
          </div>
        </details>
        {toppers.map((t) => (
          <details key={t.id} className={card}>
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-2 font-semibold">
              {t.name}
              <span className="text-sm text-muted">
                {formatPercent(t.percentage)} | {t.examLabel} {t.academicYear}
              </span>
            </summary>
            <div className="mt-4">
              <TopperForm topper={t} />
            </div>
          </details>
        ))}
      </section>
    </>
  );
}
