import Link from "next/link";
import { Calendar, FileText, Image as ImageIcon, Pin, Share2 } from "lucide-react";
import type { Notice } from "@prisma/client";
import type { Lang } from "@/lib/constants";
import { formatDate, whatsappShareLink } from "@/lib/format";
import { t, type DictKey } from "@/lib/i18n";

const CATEGORY_STYLES: Record<Notice["category"], string> = {
  HOLIDAY: "bg-red-50 text-red-800 ring-red-200",
  TRIP: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  EXAM: "bg-violet-50 text-violet-800 ring-violet-200",
  ADMISSION: "bg-amber-50 text-amber-900 ring-amber-200",
  CIRCULAR: "bg-sky-50 text-sky-800 ring-sky-200",
};

export function noticeShareText(notice: Pick<Notice, "id" | "title">, baseUrl: string): string {
  return `${notice.title}\n${baseUrl}/notices/${notice.id}`;
}

export function NoticeCard({
  notice,
  lang,
  baseUrl,
  compact = false,
}: {
  notice: Notice;
  lang: Lang;
  baseUrl: string;
  compact?: boolean;
}) {
  const categoryKey = `cat_${notice.category}` as DictKey;
  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-1 font-semibold ring-1 ${CATEGORY_STYLES[notice.category]}`}>
          {t(lang, categoryKey)}
        </span>
        {notice.isPinned ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 font-semibold text-gold-dark">
            <Pin aria-hidden="true" className="h-3 w-3" />
            {t(lang, "pinned")}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1 text-muted">
          <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
          <time dateTime={notice.noticeDate.toISOString()}>{formatDate(notice.noticeDate, lang)}</time>
        </span>
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">
        <Link href={`/notices/${notice.id}`} className="hover:text-navy hover:underline">
          {notice.title}
        </Link>
      </h3>
      {notice.body ? (
        <p className={`mt-2 whitespace-pre-line text-sm text-muted ${compact ? "line-clamp-2" : "line-clamp-4"}`}>
          {notice.body}
        </p>
      ) : null}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {notice.attachmentUrl ? (
          <a
            href={notice.attachmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-navy px-3 text-sm font-semibold text-white hover:bg-navy-dark"
          >
            {notice.attachmentKind === "image" ? (
              <ImageIcon aria-hidden="true" className="h-4 w-4" />
            ) : (
              <FileText aria-hidden="true" className="h-4 w-4" />
            )}
            {notice.attachmentKind === "image" ? t(lang, "view_photo") : t(lang, "view_pdf")}
          </a>
        ) : null}
        <a
          href={whatsappShareLink(noticeShareText(notice, baseUrl))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#15803d] px-3 text-sm font-semibold text-[#166534] hover:bg-emerald-50"
        >
          <Share2 aria-hidden="true" className="h-4 w-4" />
          {t(lang, "share_whatsapp")}
        </a>
      </div>
    </article>
  );
}
