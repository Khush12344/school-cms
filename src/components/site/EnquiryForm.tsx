"use client";

import { useActionState, useState } from "react";
import { BadgeCheck, MessageCircle } from "lucide-react";
import { submitEnquiry, type EnquiryField, type EnquiryState } from "@/server/actions/enquiry";
import { CLASS_OPTIONS, classLabel, pick, type Lang } from "@/lib/constants";
import { whatsappLink } from "@/lib/format";
import { t, type DictKey } from "@/lib/i18n";

const INITIAL: EnquiryState = { status: "idle" };

const FIELDS: ReadonlyArray<{ name: Exclude<EnquiryField, "classApplying">; label: DictKey; autoComplete: string }> = [
  { name: "studentName", label: "field_student", autoComplete: "off" },
  { name: "parentName", label: "field_parent", autoComplete: "name" },
  { name: "mobile", label: "field_mobile", autoComplete: "tel-national" },
  { name: "locality", label: "field_locality", autoComplete: "address-level2" },
];

export function EnquiryForm({
  lang,
  schoolName,
  whatsappNumber,
}: {
  lang: Lang;
  schoolName: string;
  whatsappNumber: string;
}) {
  const [state, formAction, pending] = useActionState(submitEnquiry, INITIAL);
  const [dismissedSuccess, setDismissedSuccess] = useState<EnquiryState | null>(null);
  const showSuccess = state.status === "success" && dismissedSuccess !== state;

  if (showSuccess && state.values) {
    const v = state.values;
    const message =
      `Hello ${schoolName}, I have submitted an admission enquiry.\n` +
      `Student: ${v.studentName}\nClass: ${classLabel(v.classApplying)}\n` +
      `Parent: ${v.parentName}\nMobile: ${v.mobile}\nVillage / Locality: ${v.locality}`;
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center" role="status" aria-live="polite">
        <BadgeCheck aria-hidden="true" className="mx-auto h-12 w-12 text-emerald-700" />
        <h3 className="mt-3 text-xl font-bold text-emerald-900">{t(lang, "enquiry_thanks")}</h3>
        <p className="mt-2 text-emerald-900">{t(lang, "enquiry_thanks_sub")}</p>
        {whatsappNumber ? (
          <a
            href={whatsappLink(whatsappNumber, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#15803d] px-4 font-bold text-white sm:w-auto"
          >
            <MessageCircle aria-hidden="true" className="h-5 w-5" />
            {t(lang, "send_whatsapp")}
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => setDismissedSuccess(state)}
          className="mt-4 block w-full text-sm font-semibold text-navy underline"
        >
          {t(lang, "new_enquiry")}
        </button>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : undefined;
  const errors: Partial<Record<EnquiryField, DictKey>> = state.status === "error" ? (state.errors ?? {}) : {};
  const inputClass =
    "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base text-ink shadow-sm focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30";

  function fieldError(name: EnquiryField) {
    const key = errors[name];
    return key ? (
      <p id={`${name}-error`} className="mt-1 text-sm font-medium text-red-700">
        {t(lang, key)}
      </p>
    ) : null;
  }

  return (
    <form action={formAction} noValidate className="space-y-4" key={dismissedSuccess ? "again" : "first"}>
      {state.status === "error" && state.formError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">
          {t(lang, state.formError)}
        </p>
      ) : null}

      {FIELDS.slice(0, 1).map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="text-sm font-semibold text-ink">
            {t(lang, field.label)} <span className="text-red-700">*</span>
          </label>
          <input
            id={field.name}
            name={field.name}
            required
            autoComplete={field.autoComplete}
            defaultValue={values?.[field.name] ?? ""}
            aria-invalid={Boolean(errors[field.name])}
            aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
            className={inputClass}
          />
          {fieldError(field.name)}
        </div>
      ))}

      <div>
        <label htmlFor="classApplying" className="text-sm font-semibold text-ink">
          {t(lang, "field_class")} <span className="text-red-700">*</span>
        </label>
        <select
          id="classApplying"
          name="classApplying"
          required
          defaultValue={values?.classApplying ?? ""}
          aria-invalid={Boolean(errors.classApplying)}
          aria-describedby={errors.classApplying ? "classApplying-error" : undefined}
          className={inputClass}
        >
          <option value="" disabled>
            {t(lang, "select_class")}
          </option>
          {CLASS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {pick(lang, option)}
            </option>
          ))}
        </select>
        {fieldError("classApplying")}
      </div>

      {FIELDS.slice(1).map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="text-sm font-semibold text-ink">
            {t(lang, field.label)} <span className="text-red-700">*</span>
          </label>
          <input
            id={field.name}
            name={field.name}
            required
            autoComplete={field.autoComplete}
            inputMode={field.name === "mobile" ? "numeric" : undefined}
            type={field.name === "mobile" ? "tel" : "text"}
            maxLength={field.name === "mobile" ? 14 : 120}
            placeholder={field.name === "mobile" ? "98xxxxxxxx" : undefined}
            defaultValue={values?.[field.name] ?? ""}
            aria-invalid={Boolean(errors[field.name])}
            aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
            className={inputClass}
          />
          {fieldError(field.name)}
        </div>
      ))}

      {/* Honeypot for bots - hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center rounded-lg bg-gold-dark px-4 text-base font-bold text-white hover:bg-gold-dark/90 disabled:opacity-60"
      >
        {pending ? t(lang, "submitting") : t(lang, "submit_enquiry")}
      </button>
    </form>
  );
}
