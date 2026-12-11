import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const [lang, s] = await Promise.all([getLang(), getSettings()]);
  const fullAddress = `${s.address}${s.pinCode ? ` - ${s.pinCode}` : ""}`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.schoolName}, ${fullAddress}`)}`;

  const rows = [
    s.address ? { icon: MapPin, label: t(lang, "address"), value: fullAddress, href: directions, external: true } : null,
    s.officePhone ? { icon: Phone, label: t(lang, "office_phone"), value: s.officePhone, href: telLink(s.officePhone) } : null,
    s.principalPhone
      ? { icon: Phone, label: t(lang, "principal_phone"), value: s.principalPhone, href: telLink(s.principalPhone) }
      : null,
    s.email ? { icon: Mail, label: t(lang, "email"), value: s.email, href: `mailto:${s.email}` } : null,
    s.officeHours ? { icon: Clock, label: t(lang, "office_hours"), value: s.officeHours } : null,
  ].filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <>
      <PageHeader title={t(lang, "contact_title")} intro={t(lang, "contact_intro")} />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-2">
        <div className="space-y-4">
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {rows.map((row) => (
              <li key={row.label} className="flex gap-3 p-4">
                <row.icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-muted">{row.label}</p>
                  {"href" in row && row.href ? (
                    <a
                      href={row.href}
                      {...("external" in row && row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="break-words font-medium text-navy hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    <p className="font-medium text-ink">{row.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="grid gap-3 sm:grid-cols-2">
            {s.officePhone ? (
              <a
                href={telLink(s.officePhone)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-4 font-bold text-white hover:bg-navy-dark"
              >
                <Phone aria-hidden="true" className="h-5 w-5" />
                {t(lang, "call_office")}
              </a>
            ) : null}
            {s.whatsappNumber ? (
              <a
                href={whatsappLink(s.whatsappNumber, `Hello ${s.schoolName}, I would like to know about admissions.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 font-bold text-white"
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" />
                {t(lang, "whatsapp_desk")}
              </a>
            ) : null}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {s.mapEmbedUrl ? (
            <iframe
              src={s.mapEmbedUrl}
              title={`${s.schoolName} location map`}
              className="h-80 w-full lg:h-full lg:min-h-[420px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-80 items-center justify-center gap-2 font-semibold text-navy hover:underline"
            >
              <MapPin aria-hidden="true" className="h-5 w-5" />
              {t(lang, "get_directions")}
            </a>
          )}
        </div>
      </div>
    </>
  );
}
