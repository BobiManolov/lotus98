import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { ARTICLES } from "@/data/articles";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Статии",
  description: `Полезни съвети и информация за PVC и алуминиева дограма, стъклопакети, комарници и поддръжка — ${SITE.name}.`,
};

export default function ArticlesPage() {
  return (
    <>
      <InnerPageHero
        title="Статии"
        subtitle="Полезни съвети и информация от нашия екип"
      />

      <section className="bg-[var(--background)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ARTICLES.map((article) => (
              <Link
                key={article.slug}
                href={`/statii/${article.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/[0.03] transition-[transform,box-shadow] duration-200 ease-out motion-safe:hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-[200px] w-full">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h2 className="text-lg font-bold leading-snug tracking-tight text-brand-900 sm:text-xl">
                    {article.title}
                  </h2>
                  <span className="mt-auto pt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent-dark">
                    Прочети повече
                    <span
                      aria-hidden
                      className="transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-white py-14 sm:py-16" />
    </>
  );
}
