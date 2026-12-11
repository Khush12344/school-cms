"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bus,
  FileText,
  GraduationCap,
  Images,
  LayoutDashboard,
  Megaphone,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

const ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Users },
  { href: "/admin/notices", label: "Notices", icon: FileText },
  { href: "/admin/posters", label: "Poster & Ticker", icon: Megaphone },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/academics", label: "Results", icon: GraduationCap },
  { href: "/admin/transport", label: "Bus Routes", icon: Bus },
  { href: "/admin/disclosure", label: "Disclosure", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ newEnquiries }: { newEnquiries: number }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <nav aria-label="Admin">
      <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {ITEMS.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold lg:text-base ${
                active(item.href) ? "bg-navy text-white" : "bg-white text-ink ring-1 ring-slate-200 hover:bg-navy-soft lg:ring-0"
              }`}
            >
              <item.icon aria-hidden="true" className="h-5 w-5" />
              {item.label}
              {item.href === "/admin/enquiries" && newEnquiries > 0 ? (
                <span className="ml-auto rounded-full bg-gold-dark px-2 py-0.5 text-xs font-bold text-white">
                  {newEnquiries}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
