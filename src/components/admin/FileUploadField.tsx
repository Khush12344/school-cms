"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import { FileText, Loader, Trash2, Upload } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import type { UploadFolder } from "@/lib/constants";
import { uploadFile } from "@/lib/upload-client";
import { hint as hintClass, label as labelClass } from "./styles";

type Accept = "image" | "pdf" | "image-or-pdf";

const ACCEPT_ATTR: Record<Accept, string> = {
  image: "image/jpeg,image/png,image/webp",
  pdf: "application/pdf",
  "image-or-pdf": "image/jpeg,image/png,image/webp,application/pdf",
};

/**
 * Upload control for admin forms. The file is compressed (photos) and uploaded
 * straight to storage when chosen; the form then only submits its URL in a
 * hidden input named `name`. Also submits `${name}Kind` ("image" | "pdf") and
 * `${name}Name` (original file name).
 */
export function FileUploadField({
  name,
  label,
  folder,
  accept = "image",
  defaultUrl = "",
  defaultKind,
  defaultName = "",
  hint,
}: {
  name: string;
  label: string;
  folder: UploadFolder;
  accept?: Accept;
  defaultUrl?: string;
  defaultKind?: "image" | "pdf" | "";
  defaultName?: string;
  hint?: string;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const guessKind = (url: string): "image" | "pdf" | "" =>
    !url ? "" : url.toLowerCase().split("?")[0].endsWith(".pdf") ? "pdf" : "image";
  const [url, setUrl] = useState(defaultUrl);
  const [kind, setKind] = useState<"image" | "pdf" | "">(defaultKind || guessKind(defaultUrl));
  const [fileName, setFileName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const uploaded = await uploadFile(file, folder, {
        allowImage: accept !== "pdf",
        allowPdf: accept !== "image",
      });
      setUrl(uploaded.url);
      setKind(uploaded.kind);
      setFileName(uploaded.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clear() {
    setUrl("");
    setKind("");
    setFileName("");
  }

  return (
    <div>
      <span className={labelClass} id={`${id}-label`}>
        {label}
      </span>
      <input type="hidden" name={name} value={url} />
      <input type="hidden" name={`${name}Kind`} value={kind} />
      <input type="hidden" name={`${name}Name`} value={fileName} />

      {url ? (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2">
          {kind === "image" ? (
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-white">
              <MediaImage src={url} alt="Uploaded file preview" fill sizes="80px" className="object-cover" />
            </div>
          ) : (
            <FileText aria-hidden="true" className="h-10 w-10 shrink-0 text-navy" />
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 truncate text-sm font-medium text-navy underline"
          >
            {fileName || url.split("/").pop()}
          </a>
          <button
            type="button"
            onClick={clear}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
          >
            <Trash2 aria-hidden="true" className="h-5 w-5" />
            <span className="sr-only">Remove file</span>
          </button>
        </div>
      ) : null}

      <label
        htmlFor={id}
        className={`mt-2 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-3 text-base font-semibold ${
          busy ? "border-slate-300 text-muted" : "border-navy/40 text-navy hover:bg-navy-soft"
        }`}
      >
        {busy ? (
          <Loader aria-hidden="true" className="h-5 w-5 animate-spin" />
        ) : (
          <Upload aria-hidden="true" className="h-5 w-5" />
        )}
        {busy ? "Uploading..." : url ? "Replace file" : "Choose file"}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT_ATTR[accept]}
        aria-label={label}
        onChange={onChange}
        disabled={busy}
        className="sr-only"
      />
      {error ? (
        <p role="alert" className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
      {hint ? <p className={hintClass}>{hint}</p> : null}
    </div>
  );
}
