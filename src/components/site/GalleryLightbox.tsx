"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";

type Photo = { id: string; url: string; caption: string };

export function GalleryLightbox({
  photos,
  albumTitle,
  labels,
}: {
  photos: Photo[];
  albumTitle: string;
  labels: { close: string; previous: string; next: string };
}) {
  const [index, setIndex] = useState<number | null>(null);
  const count = photos.length;

  const close = useCallback(() => setIndex(null), []);
  const show = useCallback((delta: number) => {
    setIndex((current) => (current === null ? current : (current + delta + count) % count));
  }, [count]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") show(1);
      if (event.key === "ArrowLeft") show(-1);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, close, show]);

  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-200"
            >
              <MediaImage
                src={photo.url}
                alt={photo.caption || `${albumTitle} ${i + 1}`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-opacity group-hover:opacity-90"
              />
            </button>
          </li>
        ))}
      </ul>

      {current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption || albumTitle}
          className="fixed inset-0 z-50 flex flex-col bg-black/95"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="flex items-center justify-between p-3 text-white">
            <p className="text-sm">
              {(index ?? 0) + 1} / {count}
            </p>
            <button
              type="button"
              onClick={close}
              autoFocus
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X aria-hidden="true" className="h-6 w-6" />
              <span className="sr-only">{labels.close}</span>
            </button>
          </div>
          <div className="relative min-h-0 flex-1" onClick={close}>
            <MediaImage
              src={current.url}
              alt={current.caption || albumTitle}
              fill
              sizes="100vw"
              className="object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
          <div className="flex items-center justify-between gap-3 p-3 text-white">
            <button
              type="button"
              onClick={() => show(-1)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronLeft aria-hidden="true" className="h-7 w-7" />
              <span className="sr-only">{labels.previous}</span>
            </button>
            <p className="line-clamp-2 flex-1 text-center text-sm">{current.caption}</p>
            <button
              type="button"
              onClick={() => show(1)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronRight aria-hidden="true" className="h-7 w-7" />
              <span className="sr-only">{labels.next}</span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
