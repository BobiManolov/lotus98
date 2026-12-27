import type { NextConfig } from "next";
import { REDIRECTS } from "./src/content/redirects";

/**
 * Заглавки за сигурност за всяка страница. HSTS го добавя Vercel.
 * Нарочно не ограничаваме скриптовете: Google Ads ползва различни адреси по държави и строг списък
 * би спрял тихо отчитането на рекламите.
 */
const SECURITY_HEADERS = [
  // Никой не може да покаже сайта в рамка на чужда страница.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return REDIRECTS;
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        // Черновата на *.vercel.app не излиза в Google; истинският домейн не е засегнат.
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
