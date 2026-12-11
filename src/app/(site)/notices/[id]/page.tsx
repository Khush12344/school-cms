import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, FileText, Share2 } from "lucide-react";
import { noticeShareText } from "@/components/site/NoticeCard";
import { MediaImage } from "@/components/ui/MediaImage";
import { getNotice } from "@/lib/data";
import { formatDate, whatsappShareLink } from "@/lib/format";
import { t, type DictKey } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getBaseUrl } from "@/lib/site-url";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const notice = await getNotice(id);
  if (!notice) return { title: "Notice not found" };
  return { title: notice.title, description: notice.body.slice(0, 160) };
}

export default async function NoticeDetailPage({ params }: Props) {
  const { id } = await params;
  const [lang, notice, baseUrl] = await Promise.all([getLang(), getNotice(id), getBaseUrl()]);
  if (!notice) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/notices" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {t(lang, "back_to_notices")}
      </Link>
      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <p className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-navy-soft px-3 py-1 font-semibold text-navy">
            {t(lang, `cat_${notice.category}` as DictKey)}
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <Calendar aria-hidden="true" className="h-4 w-4" />
            <time dateTime={notice.noticeDate.toISOString()}>{formatDate(notice.noticeDate, lang)}</time>
          </span>
        </p>
        <h1 className="mt-4 text-2xl font-bold leading-snug text-ink sm:text-3xl">{notice.title}</h1>
        {notice.body ? <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink">{notice.body}</p> : null}

        {notice.attachmentUrl && notice.attachmentKind === "image" ? (
          <a href={notice.attachmentUrl} target="_blank" rel="noopener noreferrer" className="mt-6 block">
            <MediaImage
              src={notice.attachmentUrl}
              alt={notice.title}
              width={1200}
              height={1600}
              sizes="(max-width: 768px) 100vw, 768px"
              className="h-auto w-full rounded-lg border border-slate-200"
            />
          </a>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {notice.attachmentUrl ? (
            <a
              href={notice.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-4 font-semibold text-white hover:bg-navy-dark"
            >
              <FileText aria-hidden="true" className="h-5 w-5" />
              {notice.attachmentKind === "image" ? t(lang, "view_photo") : t(lang, "view_pdf")}
            </a>
          ) : null}
          <a
            href={whatsappShareLink(noticeShareText(notice, baseUrl))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 font-semibold text-white"
          >
            <Share2 aria-hidden="true" className="h-5 w-5" />
            {t(lang, "share_whatsapp")}
          </a>
        </div>
      </div>
    </article>
  );
}
