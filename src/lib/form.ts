/** Helpers for reading FormData in server actions. */

export function str(formData: FormData, key: string, maxLength = 5000): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function int(formData: FormData, key: string, fallback = 0): number {
  const value = Number.parseInt(str(formData, key), 10);
  return Number.isFinite(value) ? value : fallback;
}

export function float(formData: FormData, key: string, fallback = 0): number {
  const value = Number.parseFloat(str(formData, key));
  return Number.isFinite(value) ? value : fallback;
}

/** Checkbox: present with value "on" (or "true") means checked. */
export function bool(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true";
}

/** Only accept file URLs we produced: site-relative paths or http(s) URLs. */
export function fileUrl(formData: FormData, key: string): string {
  const value = str(formData, key, 1000);
  if (!value) return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}
