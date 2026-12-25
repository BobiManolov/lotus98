import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/tseni", destination: "/prices", permanent: true },
      { source: "/spetsialni-oferti", destination: "/prices", permanent: true },
      { source: "/prices/komarnitsi", destination: "/prices/komarnici", permanent: true },
      { source: "/prices/komarnici-kalkulator", destination: "/prices/komarnici", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Черновата на *.vercel.app не излиза в Google; истинският домейн не е засегнат.
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
