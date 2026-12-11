"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Lang } from "@/lib/constants";

/** EN | ಕನ್ನಡ switch. Stores the choice in a cookie and re-renders the page on the server. */
export function LangToggle({ lang, className = "" }: { lang: Lang; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Lang) {
    if (next === lang) return;
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  const base = "rounded px-2 py-1 text-sm font-semibold transition-colors";
  return (
    <div
      role="group"
      aria-label="Language / ಭಾಷೆ"
      className={`inline-flex items-center gap-1 ${pending ? "opacity-70" : ""} ${className}`}
    >
      <button
        type="button"
        onClick={() => choose("en")}
        aria-pressed={lang === "en"}
        className={`${base} ${lang === "en" ? "bg-white text-navy" : "text-white hover:bg-white/15"}`}
      >
        EN
      </button>
      <span aria-hidden="true" className="text-white/60">
        |
      </span>
      <button
        type="button"
        onClick={() => choose("kn")}
        aria-pressed={lang === "kn"}
        lang="kn"
        className={`${base} ${lang === "kn" ? "bg-white text-navy" : "text-white hover:bg-white/15"}`}
      >
        ಕನ್ನಡ
      </button>
    </div>
  );
}
