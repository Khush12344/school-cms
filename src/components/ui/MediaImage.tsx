import Image, { type ImageProps } from "next/image";

const MEDIA_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "").replace(/\/$/, "");

/**
 * next/image wrapper for CMS media. Files on this site or on the configured
 * storage bucket are optimised; SVG placeholders and any other host are
 * served as-is so a pasted URL can never break the page.
 */
export function MediaImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const isSvg = src.toLowerCase().split("?")[0].endsWith(".svg");
  const isLocal = src.startsWith("/") && !src.startsWith("//");
  const isMedia = Boolean(MEDIA_BASE) && src.startsWith(`${MEDIA_BASE}/`);
  const unoptimized = props.unoptimized ?? (isSvg || !(isLocal || isMedia));
  return <Image {...props} unoptimized={unoptimized} />;
}
