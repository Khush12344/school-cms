import type { GalleryAlbum } from "@prisma/client";
import { ALBUM_CATEGORIES, ALBUM_CATEGORY_LABELS } from "@/lib/constants";
import { toDateInput } from "@/lib/format";
import { saveAlbum } from "@/server/actions/gallery";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { input, label } from "./styles";

export function AlbumForm({ album }: { album?: GalleryAlbum }) {
  const p = album?.id ?? "new-album";
  return (
    <form action={saveAlbum} className="space-y-3">
      {album ? <input type="hidden" name="id" value={album.id} /> : null}
      <Field idPrefix={p} name="title" label="Album name" defaultValue={album?.title ?? ""} placeholder="Annual Day 2026" required />
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${p}-category`} className={label}>
            Category
          </label>
          <select id={`${p}-category`} name="category" defaultValue={album?.category ?? "CAMPUS"} className={input}>
            {ALBUM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ALBUM_CATEGORY_LABELS[c].en}
              </option>
            ))}
          </select>
        </div>
        <Field idPrefix={p} name="eventDate" label="Event date" type="date" defaultValue={toDateInput(album?.eventDate ?? null)} />
        <Field idPrefix={p} name="sortOrder" label="Display order" type="number" defaultValue={album?.sortOrder ?? 0} />
      </div>
      <div>
        <label htmlFor={`${p}-description`} className={label}>
          Short description (optional)
        </label>
        <textarea id={`${p}-description`} name="description" rows={2} defaultValue={album?.description ?? ""} className={input} />
      </div>
      <SubmitButton>{album ? "Save album details" : "Create album"}</SubmitButton>
    </form>
  );
}
