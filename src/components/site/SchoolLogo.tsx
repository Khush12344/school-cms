import { MediaImage } from "@/components/ui/MediaImage";

export function SchoolLogo({ src, name, size = 48 }: { src: string; name: string; size?: number }) {
  if (src) {
    return (
      <MediaImage
        src={src}
        alt={`${name} logo`}
        width={size}
        height={size}
        className="shrink-0 rounded-full bg-white object-contain"
        style={{ width: size, height: size }}
        priority
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-navy font-bold text-white"
      style={{ width: size, height: size, fontSize: size / 3 }}
    >
      {initials || "S"}
    </span>
  );
}
