import { MessageCircle, Phone } from "lucide-react";
import type { Lang } from "@/lib/constants";
import { telLink, whatsappLink } from "@/lib/format";
import { t } from "@/lib/i18n";

/** Fixed bottom bar on phones: Call Office + WhatsApp Admission Desk. */
export function MobileActionBar({
  lang,
  officePhone,
  whatsappNumber,
  schoolName,
}: {
  lang: Lang;
  officePhone: string;
  whatsappNumber: string;
  schoolName: string;
}) {
  if (!officePhone && !whatsappNumber) return null;
  const message = `Hello ${schoolName}, I would like to know about admissions.`;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white p-2 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] md:hidden">
      {officePhone ? (
        <a
          href={telLink(officePhone)}
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-navy px-3 text-sm font-bold text-white"
        >
          <Phone aria-hidden="true" className="h-5 w-5" />
          {t(lang, "call_office")}
        </a>
      ) : (
        <span />
      )}
      {whatsappNumber ? (
        <a
          href={whatsappLink(whatsappNumber, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-3 text-sm font-bold text-white"
        >
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
          {t(lang, "whatsapp_desk")}
        </a>
      ) : (
        <span />
      )}
    </div>
  );
}
