import type { Metadata } from "next";
import { PAGE_SEO, SHARE_IMAGE, type StaticPagePath } from "@/content/seo";
import { SITE } from "@/content/site";

type PageSeo = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
};

/** Заглавие, описание, canonical и Open Graph за една страница. Адресите се допълват от metadataBase. */
export function pageMetadata({ path, title, description, type = "website" }: PageSeo): Metadata {
  return {
    // Началната страница вече съдържа името на фирмата – без добавка от шаблона.
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "bg_BG",
      siteName: SITE.name,
      url: path,
      title,
      description,
      // Без този ред вътрешните страници остават без картинка: openGraph не се наследява частично.
      images: [SHARE_IMAGE],
    },
  };
}

export function staticPageMetadata(path: StaticPagePath): Metadata {
  return pageMetadata({ path, ...PAGE_SEO[path] });
}
