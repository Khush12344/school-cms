import type { NextConfig } from "next";

type RemotePatterns = NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>;

/**
 * Uploaded media lives on S3-compatible storage (Cloudflare R2 / Supabase).
 * Allow next/image to optimise files from that public base URL only.
 */
function mediaRemotePatterns(): RemotePatterns {
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (!base) return [];
  try {
    const url = new URL(base);
    const protocol = url.protocol === "http:" ? "http" : "https";
    const pathname = `${url.pathname.replace(/\/$/, "")}/**`;
    return [{ protocol, hostname: url.hostname, port: url.port, pathname }];
  } catch {
    return [];
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // No ESLint dependency is shipped; type-checking still runs during `next build`.
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: mediaRemotePatterns(),
    formats: ["image/avif", "image/webp"],
  },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
