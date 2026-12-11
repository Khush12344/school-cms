import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star, Trash2 } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { AlbumForm } from "@/components/admin/AlbumForm";
import { BulkPhotoUploader } from "@/components/admin/BulkPhotoUploader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { btnSecondary, card } from "@/components/admin/styles";
import { MediaImage } from "@/components/ui/MediaImage";
import { requireAdmin } from "@/lib/auth";
import { getAlbum } from "@/lib/data";
import { deleteAlbum, deletePhoto, setAlbumCover, updatePhoto } from "@/server/actions/gallery";

export const metadata = { title: "Album" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> };

const smallBtn =
  "inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 text-sm font-semibold text-ink hover:bg-slate-50";
const smallDanger =
  "inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-red-300 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50";

export default async function AdminAlbumPage({ params, searchParams }: Props) {
  const [admin, { id }, { msg }] = await Promise.all([requireAdmin(), params, searchParams]);
  const album = await getAlbum(id, admin.schoolId);
  if (!album) notFound();

  return (
    <>
      <Link href="/admin/gallery" className="mb-3 inline-flex items-center gap-1 font-semibold text-navy hover:underline">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        All albums
      </Link>
      <AdminPageTitle
        title={album.title}
        intro={`${album.photos.length} photos`}
        actions={
          <Link href={`/gallery/${album.id}`} target="_blank" className={btnSecondary}>
            View on website
          </Link>
        }
      />
      <Flash msg={msg} />

      <section className={card}>
        <h2 className="mb-3 text-lg font-bold text-navy">Upload photos</h2>
        <BulkPhotoUploader albumId={album.id} />
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-bold text-navy">Photos in this album</h2>
        {album.photos.length === 0 ? (
          <p className="text-muted">No photos yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {album.photos.map((photo) => (
              <li key={photo.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="relative aspect-[4/3] bg-slate-200">
                  <MediaImage src={photo.url} alt={photo.caption || album.title} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                  {album.coverUrl === photo.url ? (
                    <span className="absolute left-2 top-2 rounded-full bg-gold-dark px-2 py-0.5 text-xs font-bold text-white">Cover</span>
                  ) : null}
                </div>
                <form action={updatePhoto} className="space-y-2 p-2">
                  <input type="hidden" name="id" value={photo.id} />
                  <input type="hidden" name="albumId" value={album.id} />
                  <label htmlFor={`caption-${photo.id}`} className="sr-only">
                    Caption
                  </label>
                  <input
                    id={`caption-${photo.id}`}
                    name="caption"
                    defaultValue={photo.caption}
                    placeholder="Caption (optional)"
                    className="block w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                  />
                  <div className="flex gap-1">
                    <SubmitButton className={smallBtn} pendingText="...">
                      Save
                    </SubmitButton>
                    <SubmitButton className={smallBtn} pendingText="..." formAction={setAlbumCover}>
                      <span className="sr-only">Set as cover</span>
                      <Star aria-hidden="true" className="h-4 w-4" />
                    </SubmitButton>
                    <ConfirmButton formAction={deletePhoto} message="Delete this photo?" className={smallDanger}>
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      <span className="sr-only">Delete photo</span>
                    </ConfirmButton>
                  </div>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${card} mt-8`}>
        <h2 className="mb-3 text-lg font-bold text-navy">Album details</h2>
        <AlbumForm album={album} />
      </section>

      <section className={`${card} mt-6 border-red-200`}>
        <h2 className="text-lg font-bold text-red-800">Delete album</h2>
        <p className="mt-1 text-sm text-muted">Removes the album and all its photos from the website.</p>
        <form action={deleteAlbum} className="mt-3">
          <input type="hidden" name="id" value={album.id} />
          <ConfirmButton message={`Delete the album "${album.title}" and all ${album.photos.length} photos?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete album
          </ConfirmButton>
        </form>
      </section>
    </>
  );
}
