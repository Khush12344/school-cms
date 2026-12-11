import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { SchoolLogo } from "@/components/site/SchoolLogo";
import { getAdminSession, safeAdminPath } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getCurrentSchoolOrNull, isSchoolActiveAndValid } from "@/lib/tenant";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function AdminLoginPage({ searchParams }: Props) {
  const school = await getCurrentSchoolOrNull();
  if (!school) notFound();
  if (!isSchoolActiveAndValid(school)) redirect("/suspended");

  const params = await searchParams;
  const next = safeAdminPath(Array.isArray(params.next) ? params.next[0] : params.next);
  if (await getAdminSession()) redirect(next);
  const settings = await getSettings(school.id);

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-soft px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <SchoolLogo src={settings.logoUrl} name={settings.schoolName} size={64} />
          <h1 className="mt-3 text-xl font-bold text-navy">{settings.schoolName}</h1>
          <p className="text-sm text-muted">School website admin</p>
        </div>
        <div className="mt-6">
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
