"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";

type Props = {
  /** Changes whenever the poster is edited, so a new poster shows again. */
  version: string;
  title: string;
  imageUrl: string;
  ctaText: string;
  whatsappHref: string | null;
  whatsappLabel: string;
  closeLabel: string;
};

const STORAGE_KEY = "school-poster-dismissed";

/** Popup poster shown once per poster version on the first visit. */
export function PosterModal({ version, title, imageUrl, ctaText, whatsappHref, whatsappLabel, closeLabel }: Props) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) !== version) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [version]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, version);
    } catch {
      // storage unavailable (private mode) - poster may show again next visit
    }
  }

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          className="absolute right-2 top-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow"
        >
          <X aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">{closeLabel}</span>
        </button>
        <div className="relative aspect-[4/5] max-h-[65vh] w-full bg-navy-soft">
          <MediaImage src={imageUrl} alt={title} fill sizes="(max-width: 480px) 100vw, 448px" className="object-contain" />
        </div>
        <div className="space-y-3 p-4">
          <h2 id="poster-title" className="text-center text-lg font-bold text-navy">
            {title}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={dismiss}
                className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-3 font-bold text-white"
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" />
                {whatsappLabel}
              </a>
            ) : null}
            <Link
              href="/admissions#enquiry"
              onClick={dismiss}
              className={`flex min-h-12 items-center justify-center rounded-lg bg-gold-dark px-3 font-bold text-white ${
                whatsappHref ? "" : "sm:col-span-2"
              }`}
            >
              {ctaText}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
