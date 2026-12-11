import Link from "next/link";
import { Bell, FileText, Images, Megaphone, Phone, Plus, Users } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { card } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth";
import { classLabel, ENQUIRY_STATUS_LABELS } from "@/lib/constants";
import { getDashboardStats } from "@/lib/data";
import { formatDate, telLink } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const [stats, recent] = await Promise.all([
    getDashboardStats(admin.schoolId),
    prisma.admissionEnquiry.findMany({
      where: { schoolId: admin.schoolId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const cards = [
    { label: "New Admission Enquiries", value: String(stats.newEnquiries), icon: Bell, href: "/admin/enquiries?status=NEW", badge: stats.newEnquiries > 0 },
    { label: "Active Notices", value: String(stats.activeNotices), icon: FileText, href: "/admin/notices", badge: false },
    { label: "Popup Poster", value: stats.posterOn ? "ON" : "OFF", icon: Megaphone, href: "/admin/posters", badge: false },
    { label: "Total Gallery Photos", value: String(stats.photos), icon: Images, href: "/admin/gallery", badge: false },
  ];

  const actions = [
    { label: "+ Post Holiday / Notice / Trip PDF", href: "/admin/notices#new", icon: Plus, tone: "bg-navy" },
    { label: "+ Upload Admission Poster", href: "/admin/posters", icon: Megaphone, tone: "bg-gold-dark" },
    { label: "+ Upload Gallery Photos", href: "/admin/gallery", icon: Images, tone: "bg-[#0f766e]" },
    { label: "View Parent Enquiries", href: "/admin/enquiries", icon: Users, tone: "bg-[#15803d]" },
  ];

  return (
    <>
      <AdminPageTitle title="Dashboard" intro="Everything important on one screen." />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className={`${card} relative block h-full hover:ring-2 hover:ring-navy/30`}>
              <c.icon aria-hidden="true" className="h-6 w-6 text-navy" />
              <p className="mt-2 text-3xl font-bold text-ink">{c.value}</p>
              <p className="text-sm font-medium text-muted">{c.label}</p>
              {c.badge ? (
                <span className="absolute right-3 top-3 rounded-full bg-gold-dark px-2 py-0.5 text-xs font-bold text-white">
                  Unread
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {actions.map((a) => (
          <li key={a.label}>
            <Link
              href={a.href}
              className={`${a.tone} flex min-h-20 items-center gap-3 rounded-2xl px-5 text-lg font-bold text-white shadow-sm hover:opacity-95`}
            >
              <a.icon aria-hidden="true" className="h-7 w-7 shrink-0" />
              {a.label}
            </Link>
          </li>
        ))}
      </ul>

      <section className={`${card} mt-6`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy">Latest enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold text-navy underline">
            See all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-3 text-muted">No enquiries yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200">
            {recent.map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {e.studentName} <span className="font-normal text-muted">({classLabel(e.classApplying)})</span>
                  </p>
                  <p className="text-sm text-muted">
                    {e.parentName} | {e.locality} | {formatDate(e.createdAt)} | {ENQUIRY_STATUS_LABELS[e.status]}
                  </p>
                </div>
                <a
                  href={telLink(e.mobile)}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-white"
                >
                  <Phone aria-hidden="true" className="h-5 w-5" />
                  <span className="sr-only">Call {e.parentName}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
