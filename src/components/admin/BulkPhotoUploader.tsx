"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { Loader, Upload } from "lucide-react";
import { addPhotos, type NewPhoto } from "@/server/actions/gallery";
import { uploadFile } from "@/lib/upload-client";

/** Pick many phone photos at once; each is compressed, uploaded and added to the album. */
export function BulkPhotoUploader({ albumId }: { albumId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setMessage("");
    setErrors([]);
    setProgress({ done: 0, total: files.length });

    const uploaded: NewPhoto[] = [];
    const failed: string[] = [];
    // One at a time: kinder to slow mobile connections than parallel uploads.
    for (const [index, file] of files.entries()) {
      try {
        const result = await uploadFile(file, "gallery", { allowPdf: false });
        uploaded.push({ url: result.url, width: result.width, height: result.height, caption: "" });
      } catch (e) {
        failed.push(`${file.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      }
      setProgress({ done: index + 1, total: files.length });
    }

    try {
      if (uploaded.length > 0) {
        const { added } = await addPhotos(albumId, uploaded);
        setMessage(`${added} photo${added === 1 ? "" : "s"} added to the album.`);
      }
    } catch (e) {
      failed.push(e instanceof Error ? e.message : "Could not save photos.");
    }
    setErrors(failed);
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  const busy = progress !== null;
  return (
    <div>
      <label
        htmlFor="bulk-photos"
        className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-5 text-center ${
          busy ? "border-slate-300 text-muted" : "border-navy/40 text-navy hover:bg-navy-soft"
        }`}
      >
        {busy ? (
          <Loader aria-hidden="true" className="h-7 w-7 animate-spin" />
        ) : (
          <Upload aria-hidden="true" className="h-7 w-7" />
        )}
        <span className="text-lg font-bold">
          {progress ? `Uploading ${progress.done} of ${progress.total}...` : "+ Select photos to upload"}
        </span>
        <span className="text-sm text-muted">You can select many photos at once. They are compressed automatically.</span>
      </label>
      <input
        ref={inputRef}
        id="bulk-photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={busy}
        onChange={onChange}
        className="sr-only"
      />
      {message ? (
        <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-800">
          {message}
        </p>
      ) : null}
      {errors.length > 0 ? (
        <ul role="alert" className="mt-3 space-y-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
