"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-navy">Something went wrong</h1>
      <p className="text-muted">Please try again. If the problem continues, call the school office.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-navy px-5 py-3 font-semibold text-white hover:bg-navy-dark"
      >
        Try again
      </button>
    </main>
  );
}
