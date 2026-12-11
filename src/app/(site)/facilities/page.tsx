import type { Metadata } from "next";
import { Bus, ShieldCheck } from "lucide-react";
import { FacilityGrid } from "@/components/site/FacilityGrid";
import { PageHeader, SectionTitle } from "@/components/site/PageHeader";
import { listRoutes } from "@/lib/data";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Facilities, Bus Routes & Safety" };

export default async function FacilitiesPage() {
  const [lang, routes] = await Promise.all([getLang(), listRoutes()]);

  return (
    <>
      <PageHeader title={t(lang, "facilities_title")} intro={t(lang, "facilities_intro")} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        <section aria-labelledby="routes">
          <SectionTitle id="routes">{t(lang, "bus_routes")}</SectionTitle>

          {/* Phones: one card per route */}
          <ul className="mt-6 space-y-3 md:hidden">
            {routes.map((route) => (
              <li key={route.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 font-bold text-navy">
                    <Bus aria-hidden="true" className="h-5 w-5" />
                    {t(lang, "route_no")} {route.routeNumber}
                    {route.routeName ? <span className="font-medium text-muted">- {route.routeName}</span> : null}
                  </p>
                </div>
                <p className="mt-2 text-sm">
                  <span className="font-semibold">{t(lang, "villages_covered")}: </span>
                  {route.villages}
                </p>
                <p className="mt-1 text-sm">
                  <span className="font-semibold">{t(lang, "pickup_time")}: </span>
                  {route.pickupTimes}
                </p>
                {route.hasFemaleAttendant ? (
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    {t(lang, "female_attendant")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>

          {/* Tablets and desktops: table */}
          <div className="mt-6 hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy text-white">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t(lang, "route_no")}
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t(lang, "villages_covered")}
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t(lang, "pickup_time")}
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t(lang, "bus_no")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <tr key={route.id} className="border-t border-slate-200 align-top">
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy">{route.routeNumber}</p>
                      <p className="text-xs text-muted">{route.routeName}</p>
                    </td>
                    <td className="px-4 py-3">{route.villages}</td>
                    <td className="whitespace-nowrap px-4 py-3">{route.pickupTimes}</td>
                    <td className="px-4 py-3">
                      {route.busNumber}
                      {route.hasFemaleAttendant ? (
                        <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-800">
                          <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                          {t(lang, "female_attendant")}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">{t(lang, "transport_note")}</p>
        </section>

        <section aria-labelledby="safety">
          <SectionTitle id="safety">{t(lang, "safety_facilities")}</SectionTitle>
          <div className="mt-6">
            <FacilityGrid lang={lang} />
          </div>
        </section>
      </div>
    </>
  );
}
