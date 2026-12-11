import type { Lang } from "./constants";

/** "12 Dec 2026" (en) or the Kannada month name equivalent. */
export function formatDate(value: Date | string | null | undefined, lang: Lang = "en"): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "kn" ? "kn-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/** yyyy-mm-dd for <input type="date"> (India time). */
export function toDateInput(value: Date | string | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

/** Parse yyyy-mm-dd from a date input as midnight India time. Returns null when empty/invalid. */
export function parseDateInput(value: FormDataEntryValue | null): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Digits only. */
export function digits(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Normalise an Indian phone number to its 10 local digits.
 * Accepts "+91 98xxx xxxxx", "098xxxxxxxx", "98xxxxxxxx". Returns null if not 10 digits.
 */
export function tenDigitMobile(value: string): string | null {
  let d = digits(value);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d.length === 10 ? d : null;
}

/** Strict validation for parent mobile numbers (Indian mobiles start with 6-9). */
export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value);
}

/** Number in international form for wa.me links, e.g. 919876543210. */
export function waNumber(phone: string): string {
  const local = tenDigitMobile(phone);
  return local ? `91${local}` : digits(phone);
}

export function whatsappLink(phone: string, text: string): string {
  return `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
}

/** Share link without a fixed recipient (user picks a chat or group). */
export function whatsappShareLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function telLink(phone: string): string {
  const local = tenDigitMobile(phone);
  return local ? `tel:+91${local}` : `tel:${digits(phone)}`;
}

export function formatPercent(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}
