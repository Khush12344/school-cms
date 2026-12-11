import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { SchoolLogo } from "@/components/site/SchoolLogo";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/server/actions/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [settings, newEnquiries] = await Promise.all([
    getSettings(admin.schoolId),
    prisma.admissionEnquiry.count({ where: { schoolId: admin.schoolId, status: "NEW" } }),
  ]);

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
          <Link href="/admin" className="flex min-w-0 flex-1 items-center gap-2">
            <SchoolLogo src={settings.logoUrl} name={settings.schoolName} size={36} />
            <span className="min-w-0">
              <span className="block truncate font-bold text-navy">{settings.schoolName}</span>
              <span className="block truncate text-xs text-muted">Logged in as {admin.name}</span>
            </span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-navy hover:bg-navy-soft"
          >
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">View website</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-7xl gap-6 px-4 py-4 lg:grid lg:grid-cols-[220px_1fr] lg:py-6">
        <aside className="mb-4 lg:mb-0">
          <div className="lg:sticky lg:top-20">
            <AdminNav newEnquiries={newEnquiries} />
          </div>
        </aside>
        <main className="min-w-0 pb-10">{children}</main>
      </div>
    </div>
  );
}
