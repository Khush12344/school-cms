import {
  BookOpen,
  Bus,
  Camera,
  Droplets,
  Flame,
  FlaskConical,
  Monitor,
  Presentation,
  ShieldCheck,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { pick, type Lang } from "@/lib/constants";
import { FACILITIES, type FacilityIcon } from "@/lib/content";

const ICONS: Record<FacilityIcon, LucideIcon> = {
  smartclass: Presentation,
  science: FlaskConical,
  computer: Monitor,
  library: BookOpen,
  playground: Trophy,
  water: Droplets,
  cctv: Camera,
  fire: Flame,
  bus: Bus,
  attendant: ShieldCheck,
};

export function FacilityGrid({ lang, limit }: { lang: Lang; limit?: number }) {
  const items = typeof limit === "number" ? FACILITIES.slice(0, limit) : FACILITIES;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <li key={item.icon} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy-soft text-navy">
              <Icon aria-hidden="true" className="h-6 w-6" />
            </span>
            <h3 className="mt-3 font-semibold text-ink">{pick(lang, item.title)}</h3>
            <p className="mt-1 text-sm text-muted">{pick(lang, item.text)}</p>
          </li>
        );
      })}
    </ul>
  );
}
