import type { Metadata } from "next";
import { School } from "lucide-react";

export const metadata: Metadata = {
  title: "School Not Found",
  robots: { index: false, follow: false },
};

export default function SchoolNotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-navy-soft text-navy">
          <School aria-hidden="true" className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-navy">School Not Found</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          No school website is configured for this domain or subdomain yet. Please check the web address or contact the
          administrator.
        </p>
      </div>
    </main>
  );
}
