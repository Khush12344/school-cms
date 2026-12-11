import type { Prisma } from "@prisma/client";
import { Download, MessageCircle, Phone, Trash2 } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { AutoSubmitSelect } from "@/components/admin/AutoSubmitSelect";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { btnSecondary, card, input, label } from "@/components/admin/styles";
import {
  CLASS_OPTIONS,
  CLASS_VALUES,
  classLabel,
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUSES,
  isEnquiryStatus,
} from "@/lib/constants";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { formatDate, telLink, whatsappLink } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { deleteEnquiry, updateEnquiry } from "@/server/actions/enquiry";

export const metadata = { title: "Admission Enquiries" };

type Props = { searchParams: Promise<{ class?: string; status?: string; msg?: string }> };

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-gold-soft text-gold-dark",
  CALLED: "bg-sky-50 text-sky-800",
  CAMPUS_VISITED: "bg-violet-50 text-violet-800",
  ADMITTED: "bg-emerald-50 text-emerald-800",
  CLOSED: "bg-slate-200 text-slate-700",
};

export default async function EnquiriesPage({ searchParams }: Props) {
  const [admin, params] = await Promise.all([requireAdmin(), searchParams]);
  const classFilter = params.class && CLASS_VALUES.includes(params.class) ? params.class : "";
  const statusFilter = isEnquiryStatus(params.status) ? params.status : "";

  const where: Prisma.AdmissionEnquiryWhereInput = { schoolId: admin.schoolId };
  if (classFilter) where.classApplying = classFilter;
  if (statusFilter) where.status = statusFilter;

  const [enquiries, counts, settings] = await Promise.all([
    prisma.admissionEnquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: 300 }),
    prisma.admissionEnquiry.groupBy({ by: ["status"], where: { schoolId: admin.schoolId }, _count: { _all: true } }),
    getSettings(admin.schoolId),
  ]);
  const countFor = (status: string) => counts.find((c) => c.status === status)?._count._all ?? 0;

  const filterQuery = new URLSearchParams();
  if (classFilter) filterQuery.set("class", classFilter);
  if (statusFilter) filterQuery.set("status", statusFilter);
  const queryString = filterQuery.toString();
  const returnTo = `/admin/enquiries${queryString ? `?${queryString}` : ""}`;

  return (
    <>
      <AdminPageTitle
        title="Admission Enquiries"
        intro="Call or WhatsApp parents in one tap and keep track of each lead."
        actions={
          <a href={`/api/admin/enquiries/export?${queryString}`} className={btnSecondary}>
            <Download aria-hidden="true" className="h-5 w-5" />
            Export to Excel (CSV)
          </a>
        }
      />
      <Flash msg={params.msg} />

      <ul className="mb-4 flex flex-wrap gap-2 text-sm">
        {ENQUIRY_STATUSES.map((s) => (
          <li key={s} className={`rounded-full px-3 py-1 font-semibold ${STATUS_STYLES[s]}`}>
            {ENQUIRY_STATUS_LABELS[s]}: {countFor(s)}
          </li>
        ))}
      </ul>

      <form method="get" className={`${card} mb-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end`}>
        <div>
          <label htmlFor="class" className={label}>
            Class
          </label>
          <select id="class" name="class" defaultValue={classFilter} className={input}>
            <option value="">All classes</option>
            {CLASS_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.en}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className={label}>
            Status
          </label>
          <select id="status" name="status" defaultValue={statusFilter} className={input}>
            <option value="">All statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ENQUIRY_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btnSecondary}>
          Filter
        </button>
      </form>

      {enquiries.length === 0 ? (
        <p className="text-muted">No enquiries match this filter.</p>
      ) : (
        <ul className="space-y-3">
          {enquiries.map((e) => {
            const reply =
              `Namaste ${e.parentName}, thank you for your admission enquiry for ${e.studentName} ` +
              `(${classLabel(e.classApplying)}) at ${settings.schoolName}. ` +
              `We would be happy to show you our campus. Please let us know a convenient day to visit.`;
            return (
              <li key={e.id} className={card}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold text-ink">{e.studentName}</p>
                    <p className="text-sm text-muted">
                      {classLabel(e.classApplying)} | Parent: {e.parentName} | {e.locality}
                    </p>
                    <p className="text-xs text-muted">Received {formatDate(e.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLES[e.status]}`}>
                    {ENQUIRY_STATUS_LABELS[e.status]}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <a
                    href={telLink(e.mobile)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-4 font-bold text-white"
                  >
                    <Phone aria-hidden="true" className="h-5 w-5" />
                    Call {e.mobile}
                  </a>
                  <a
                    href={whatsappLink(e.mobile, reply)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 font-bold text-white"
                  >
                    <MessageCircle aria-hidden="true" className="h-5 w-5" />
                    WhatsApp
                  </a>
                </div>

                <form action={updateEnquiry} className="mt-3 grid gap-2 sm:grid-cols-[200px_1fr_auto] sm:items-end">
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <div>
                    <span className={label}>Status</span>
                    <AutoSubmitSelect name="status" defaultValue={e.status} ariaLabel={`Status for ${e.studentName}`} className={input}>
                      {ENQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ENQUIRY_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </AutoSubmitSelect>
                  </div>
                  <div>
                    <label htmlFor={`notes-${e.id}`} className={label}>
                      Notes
                    </label>
                    <input
                      id={`notes-${e.id}`}
                      name="notes"
                      defaultValue={e.notes}
                      placeholder="e.g. Visiting on Saturday"
                      className={input}
                    />
                  </div>
                  <div className="flex gap-2">
                    <SubmitButton className={btnSecondary}>Save</SubmitButton>
                    <ConfirmButton formAction={deleteEnquiry} message={`Delete the enquiry for ${e.studentName}?`}>
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      <span className="sr-only">Delete</span>
                    </ConfirmButton>
                  </div>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
