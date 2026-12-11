import type { Metadata } from "next";
import Link from "next/link";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { MediaImage } from "@/components/ui/MediaImage";
import { ALBUM_CATEGORIES, ALBUM_CATEGORY_LABELS, isAlbumCategory, pick } from "@/lib/constants";
import { albumCover, listAlbums } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Photo Gallery" };

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function GalleryPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = Array.isArray(params.category) ? params.category[0] : params.category;
  const active = isAlbumCategory(raw) ? raw : null;
  const [lang, albums] = await Promise.all([getLang(), listAlbums(active)]);

  const tabs = [
    { key: null as string | null, label: t(lang, "all") },
    ...ALBUM_CATEGORIES.map((c) => ({ key: c as string | null, label: pick(lang, ALBUM_CATEGORY_LABELS[c]) })),
  ];

  return (
    <>
      <PageHeader title={t(lang, "gallery_title")} intro={t(lang, "gallery_intro")} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav aria-label="Album categories" className="-mx-4 overflow-x-auto px-4">
          <ul className="flex gap-2 pb-2">
            {tabs.map((tab) => {
              const selected = tab.key === active;
              return (
                <li key={tab.key ?? "all"} className="shrink-0">
                  <Link
                    href={tab.key ? `/gallery?category=${tab.key}` : "/gallery"}
                    aria-current={selected ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 ${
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

        {albums.length === 0 ? (
          <p className="mt-10 rounded-xl bg-white p-8 text-center text-muted">{t(lang, "no_photos")}</p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => {
              const cover = albumCover(album);
              return (
                <li key={album.id}>
                  <Link
                    href={`/gallery/${album.id}`}
                    className="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="relative aspect-[4/3] bg-slate-200">
                      {cover ? (
                        <MediaImage
                          src={cover}
                          alt={album.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-opacity group-hover:opacity-90"
                        />
                      ) : null}
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
                        <Images aria-hidden="true" className="h-3.5 w-3.5" />
                        {album._count.photos} {t(lang, "photos")}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gold-dark">
                        {pick(lang, ALBUM_CATEGORY_LABELS[album.category])}
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-ink">{album.title}</h2>
                      {album.eventDate ? (
                        <p className="text-sm text-muted">{formatDate(album.eventDate, lang)}</p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
