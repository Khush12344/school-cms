import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GalleryLightbox } from "@/components/site/GalleryLightbox";
import { PageHeader } from "@/components/site/PageHeader";
import { ALBUM_CATEGORY_LABELS, pick } from "@/lib/constants";
import { getAlbum } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const album = await getAlbum(id);
  return { title: album ? album.title : "Album not found" };
}

export default async function AlbumPage({ params }: Props) {
  const { id } = await params;
  const [lang, album] = await Promise.all([getLang(), getAlbum(id)]);
  if (!album) notFound();

  const subtitle = [pick(lang, ALBUM_CATEGORY_LABELS[album.category]), album.eventDate ? formatDate(album.eventDate, lang) : ""]
    .filter(Boolean)
    .join(" | ");

  return (
    <>
      <PageHeader title={album.title} intro={subtitle} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Link href="/gallery" className="inline-flex items-center gap-1 font-semibold text-navy hover:underline">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t(lang, "back_to_gallery")}
        </Link>
        {album.description ? <p className="mt-4 max-w-3xl text-muted">{album.description}</p> : null}
        <div className="mt-6">
          {album.photos.length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-muted">{t(lang, "no_photos")}</p>
          ) : (
            <GalleryLightbox
              albumTitle={album.title}
              photos={album.photos.map((p) => ({ id: p.id, url: p.url, caption: p.caption }))}
              labels={{ close: t(lang, "close"), previous: t(lang, "previous"), next: t(lang, "next") }}
            />
          )}
        </div>
      </div>
    </>
  );
}
