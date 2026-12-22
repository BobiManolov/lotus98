import type { MetadataRoute } from "next";
import { PRODUCT_DETAIL_PAGES } from "@/content/productDetailPages";
import { PAGE_SEO } from "@/content/seo";
import { SITE } from "@/content/site";
import { ARTICLES } from "@/data/articles";

/** Пренасочените адреси (виж next.config.ts) нарочно не са тук. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.keys(PAGE_SEO),
    ...PRODUCT_DETAIL_PAGES.map((p) => `/produkti/${p.slug}`),
    ...ARTICLES.map((a) => `/statii/${a.slug}`),
  ];

  return paths.map((path) => ({ url: new URL(path, SITE.url).toString() }));
}
