import type { Metadata } from "next";
import { ExternalLink, Globe, KeyRound, LogOut, Power, School as SchoolIcon } from "lucide-react";
import { btnDanger, btnPrimary, btnSecondary, card, input, label } from "@/components/admin/styles";
import { CreateSchoolForm } from "@/components/superadmin/CreateSchoolForm";
import { formatDate, toDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSuperadmin } from "@/lib/superadmin-auth";
import {
  resetSchoolAdminPasswordAction,
  superadminLogoutAction,
  toggleSchoolStatusAction,
  updateSchoolDomainAction,
} from "@/server/actions/superadmin";

export const metadata: Metadata = {
  title: "Superadmin Console",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ msg?: string }> };

const FLASH_MAP: Record<string, { text: string; tone: "ok" | "err" }> = {
  status: { text: "School status updated and edge cache invalidated.", tone: "ok" },
  "domain-saved": { text: "Custom domain and plan expiry updated.", tone: "ok" },
  "domain-error": { text: "Could not update custom domain (check format or duplicate domain).", tone: "err" },
  "password-reset": { text: "Admin password reset and existing sessions invalidated.", tone: "ok" },
  "password-error": { text: "New password must be at least 8 characters.", tone: "err" },
  error: { text: "Action failed. Please try again.", tone: "err" },
};

export default async function SuperadminDashboardPage({ searchParams }: Props) {
  await requireSuperadmin();
  const { msg } = await searchParams;

  const schools = await prisma.school.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      adminUsers: { select: { email: true, mobile: true }, take: 1 },
      _count: { select: { notices: true, enquiries: true, galleryAlbums: true } },
    },
  });

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const activeCount = schools.filter((s) => s.isActive).length;
  const suspendedCount = schools.length - activeCount;
  const flash = msg ? FLASH_MAP[msg] : undefined;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-slate-200 bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <SchoolIcon aria-hidden="true" className="h-6 w-6 text-gold" />
            <div>
              <h1 className="text-lg font-bold">School CMS SaaS - Superadmin</h1>
              <p className="text-xs text-slate-200">Onboard schools, configure domains, reset passwords &amp; suspend accounts</p>
            </div>
          </div>
          <form action={superadminLogoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {flash ? (
          <p
            role={flash.tone === "err" ? "alert" : "status"}
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              flash.tone === "err" ? "bg-red-50 text-red-800 ring-1 ring-red-200" : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
            }`}
          >
            {flash.text}
          </p>
        ) : null}

        <ul className="grid grid-cols-3 gap-4">
          <li className={card}>
            <p className="text-sm font-medium text-muted">Total Schools</p>
            <p className="mt-1 text-3xl font-bold text-navy">{schools.length}</p>
          </li>
          <li className={card}>
            <p className="text-sm font-medium text-muted">Active</p>
            <p className="mt-1 text-3xl font-bold text-emerald-700">{activeCount}</p>
          </li>
          <li className={card}>
            <p className="text-sm font-medium text-muted">Suspended</p>
            <p className="mt-1 text-3xl font-bold text-amber-700">{suspendedCount}</p>
          </li>
        </ul>

        <section className={card}>
          <h2 className="mb-1 text-xl font-bold text-navy">Onboard a New School</h2>
          <p className="mb-5 text-sm text-muted">
            Creates the school tenant and automatically seeds default settings, poster banner, gallery albums, and principal login.
          </p>
          <CreateSchoolForm rootDomain={rootDomain} />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-navy">All Schools ({schools.length})</h2>
          {schools.map((school) => {
            const primaryAdmin = school.adminUsers[0];
            const isExpired = Boolean(school.planExpiresAt && school.planExpiresAt.getTime() <= Date.now());
            const previewUrl = school.customDomain
              ? `https://${school.customDomain}`
              : `${rootDomain.startsWith("localhost") ? "http" : "https"}://${school.subdomain}.${rootDomain}`;

            return (
              <div key={school.id} className={card}>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-ink">{school.name}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          !school.isActive
                            ? "bg-red-50 text-red-800"
                            : isExpired
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {!school.isActive ? "Suspended" : isExpired ? "Plan Expired" : "Active"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      Subdomain: <code>{school.subdomain}</code>
                      {school.customDomain ? (
                        <>
                          {" "}
                          | Custom Domain: <code>{school.customDomain}</code>
                        </>
                      ) : null}
                      {school.planExpiresAt ? ` | Expires: ${formatDate(school.planExpiresAt)}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Admin: {primaryAdmin ? `${primaryAdmin.email} (${primaryAdmin.mobile})` : "None"} | Notices:{" "}
                      {school._count.notices} | Enquiries: {school._count.enquiries} | Albums: {school._count.galleryAlbums}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={previewUrl} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                      <ExternalLink aria-hidden="true" className="h-4 w-4" />
                      Visit
                    </a>
                    <form action={toggleSchoolStatusAction}>
                      <input type="hidden" name="schoolId" value={school.id} />
                      <button type="submit" className={school.isActive ? btnDanger : btnPrimary}>
                        <Power aria-hidden="true" className="h-4 w-4" />
                        {school.isActive ? "Suspend" : "Activate"}
                      </button>
                    </form>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <form action={updateSchoolDomainAction} className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_160px_auto] sm:items-end">
                    <input type="hidden" name="schoolId" value={school.id} />
                    <div>
                      <label htmlFor={`domain-${school.id}`} className={label}>
                        Custom Domain
                      </label>
                      <input
                        id={`domain-${school.id}`}
                        name="customDomain"
                        defaultValue={school.customDomain ?? ""}
                        placeholder="www.school.in"
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor={`expiry-${school.id}`} className={label}>
                        Plan Expiry
                      </label>
                      <input
                        id={`expiry-${school.id}`}
                        name="planExpiresAt"
                        type="date"
                        defaultValue={toDateInput(school.planExpiresAt)}
                        className={input}
                      />
                    </div>
                    <button type="submit" className={btnSecondary}>
                      <Globe aria-hidden="true" className="h-4 w-4" />
                      Save
                    </button>
                  </form>

                  <form action={resetSchoolAdminPasswordAction} className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <input type="hidden" name="schoolId" value={school.id} />
                    <div>
                      <label htmlFor={`reset-${school.id}`} className={label}>
                        Reset Admin Password (min 8 chars)
                      </label>
                      <input
                        id={`reset-${school.id}`}
                        name="newPassword"
                        type="password"
                        minLength={8}
                        required
                        placeholder="New password"
                        className={input}
                      />
                    </div>
                    <button type="submit" className={btnSecondary}>
                      <KeyRound aria-hidden="true" className="h-4 w-4" />
                      Reset Password
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
