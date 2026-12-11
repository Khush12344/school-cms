import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { AlbumForm } from "@/components/admin/AlbumForm";
import { Flash } from "@/components/admin/Flash";
import { card } from "@/components/admin/styles";
import { MediaImage } from "@/components/ui/MediaImage";
import { ALBUM_CATEGORY_LABELS } from "@/lib/constants";
import { albumCover, listAlbums } from "@/lib/data";

export const metadata = { title: "Gallery" };

type Props = { searchParams: Promise<{ msg?: string }> };

export default async function AdminGalleryPage({ searchParams }: Props) {
  const { msg } = await searchParams;
  const albums = await listAlbums();

  return (
    <>
      <AdminPageTitle title="Photo Gallery" intro="Create an album, then open it to upload many photos at once." />
      <Flash msg={msg} />

      <details className={`${card} mb-6`} open={albums.length === 0}>
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
          <Plus aria-hidden="true" className="h-5 w-5" />
          Create a new album
        </summary>
        <div className="mt-4">
          <AlbumForm />
        </div>
      </details>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {albums.map((album) => {
          const cover = albumCover(album);
          return (
            <li key={album.id}>
              <Link href={`/admin/gallery/${album.id}`} className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:ring-2 hover:ring-navy/30">
                <div className="relative aspect-[4/3] bg-slate-200">
                  {cover ? <MediaImage src={cover} alt={album.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /> : null}
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold uppercase text-gold-dark">{ALBUM_CATEGORY_LABELS[album.category].en}</p>
                  <p className="text-lg font-bold text-ink">{album.title}</p>
                  <p className="text-sm text-muted">{album._count.photos} photos | Tap to add or remove photos</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
