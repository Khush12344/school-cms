import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import { SuperadminLoginForm } from "@/components/superadmin/SuperadminLoginForm";
import { isSuperadminAuthenticated } from "@/lib/superadmin-auth";

export const metadata: Metadata = {
  title: "Superadmin Login",
  robots: { index: false, follow: false },
};

export default async function SuperadminLoginPage() {
  if (await isSuperadminAuthenticated()) redirect("/superadmin");

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-soft px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-navy text-white">
            <Shield aria-hidden="true" className="h-7 w-7" />
          </span>
          <h1 className="mt-3 text-xl font-bold text-navy">Platform Superadmin</h1>
          <p className="text-sm text-muted">Zero-code school onboarding &amp; tenant management</p>
        </div>
        <div className="mt-6">
          <SuperadminLoginForm />
        </div>
      </div>
    </main>
  );
}
