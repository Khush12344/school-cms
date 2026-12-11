import Link from "next/link";
import { FileText, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash } from "@/components/admin/Flash";
import { NoticeForm } from "@/components/admin/NoticeForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { btnSecondary, card } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth";
import { NOTICE_CATEGORY_ADMIN_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { deleteNotice, toggleNoticePin } from "@/server/actions/notices";

export const metadata = { title: "Notices" };

type Props = { searchParams: Promise<{ msg?: string }> };

export default async function AdminNoticesPage({ searchParams }: Props) {
  const [admin, { msg }] = await Promise.all([requireAdmin(), searchParams]);
  const notices = await prisma.notice.findMany({
    where: { schoolId: admin.schoolId },
    orderBy: [{ isPinned: "desc" }, { noticeDate: "desc" }],
    take: 200,
  });

  return (
    <>
      <AdminPageTitle title="Notices, Holidays & Trip PDFs" intro="Post a notice in one screen. It appears on the website at once." />
      <Flash msg={msg} />

      <section id="new" className={`${card} scroll-mt-24`}>
        <h2 className="mb-4 text-lg font-bold text-navy">+ New notice</h2>
        <NoticeForm />
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-navy">Existing notices ({notices.length})</h2>
        {notices.length === 0 ? (
          <p className="text-muted">No notices yet.</p>
        ) : (
          <ul className="space-y-3">
            {notices.map((n) => (
              <li key={n.id} className={card}>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-navy-soft px-2.5 py-1 text-navy">{NOTICE_CATEGORY_ADMIN_LABELS[n.category]}</span>
                  {n.isPinned ? <span className="rounded-full bg-gold-soft px-2.5 py-1 text-gold-dark">Pinned</span> : null}
                  {!n.isPublished ? <span className="rounded-full bg-slate-200 px-2.5 py-1 text-slate-700">Hidden</span> : null}
                  <span className="text-muted">{formatDate(n.noticeDate)}</span>
                  {n.attachmentUrl ? (
                    <a href={n.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-navy underline">
                      <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                      {n.attachmentKind === "image" ? "Photo" : "PDF"}
                    </a>
                  ) : null}
                </div>
                <p className="mt-2 font-semibold text-ink">{n.title}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/admin/notices/${n.id}`} className={btnSecondary}>
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                    Edit
                  </Link>
                  <form action={toggleNoticePin}>
                    <input type="hidden" name="id" value={n.id} />
                    <SubmitButton className={btnSecondary} pendingText="...">
                      {n.isPinned ? <PinOff aria-hidden="true" className="h-4 w-4" /> : <Pin aria-hidden="true" className="h-4 w-4" />}
                      {n.isPinned ? "Unpin" : "Pin"}
                    </SubmitButton>
                  </form>
                  <form action={deleteNotice}>
                    <input type="hidden" name="id" value={n.id} />
                    <ConfirmButton message={`Delete "${n.title}"? This cannot be undone.`}>
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
