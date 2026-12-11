import type { Metadata } from "next";
import Link from "next/link";
import { NoticeCard } from "@/components/site/NoticeCard";
import { PageHeader } from "@/components/site/PageHeader";
import { isNoticeCategory, NOTICE_CATEGORIES } from "@/lib/constants";
import { listNotices } from "@/lib/data";
import { t, type DictKey } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getBaseUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Notices, Holidays & Trip Circulars" };

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function NoticesPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = Array.isArray(params.category) ? params.category[0] : params.category;
  const active = isNoticeCategory(raw) ? raw : null;
  const [lang, notices, baseUrl] = await Promise.all([getLang(), listNotices({ category: active }), getBaseUrl()]);

  const tabs: { key: string | null; label: string }[] = [
    { key: null, label: t(lang, "cat_ALL") },
    ...NOTICE_CATEGORIES.map((c) => ({ key: c, label: t(lang, `cat_${c}` as DictKey) })),
  ];

  return (
    <>
      <PageHeader title={t(lang, "notice_board")} intro={t(lang, "notices_intro")} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav aria-label="Notice categories" className="-mx-4 overflow-x-auto px-4">
          <ul className="flex gap-2 pb-2">
            {tabs.map((tab) => {
              const selected = tab.key === active;
              return (
                <li key={tab.key ?? "all"} className="shrink-0">
                  <Link
                    href={tab.key ? `/notices?category=${tab.key}` : "/notices"}
                    aria-current={selected ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${
                      selected ? "bg-navy text-white ring-navy" : "bg-white text-ink ring-slate-300 hover:bg-navy-soft"
                    }`}
                  >
                    {tab.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {notices.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} lang={lang} baseUrl={baseUrl} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-xl bg-white p-8 text-center text-muted">{t(lang, "no_notices")}</p>
        )}
      </div>
    </>
  );
}
