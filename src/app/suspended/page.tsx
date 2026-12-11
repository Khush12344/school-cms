import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Account Renewal Pending",
  robots: { index: false, follow: false },
};

export default function SuspendedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-gold-soft text-gold-dark">
          <AlertTriangle aria-hidden="true" className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-navy">Account Renewal Pending</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          This school website is temporarily paused while the subscription renewal is pending. Please contact the
          school office or platform administrator to restore access.
        </p>
      </div>
    </main>
  );
}
