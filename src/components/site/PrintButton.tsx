"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 font-semibold text-navy shadow hover:bg-navy-soft"
    >
      <Printer aria-hidden="true" className="h-5 w-5" />
      {label}
    </button>
  );
}
