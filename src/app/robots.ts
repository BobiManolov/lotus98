import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Черновата на *.vercel.app се пази с X-Robots-Tag (next.config.ts) – тук не се забранява.
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", SITE.url).toString(),
  };
}
