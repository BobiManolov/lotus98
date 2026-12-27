import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { RelatedArticles } from "@/components/RelatedArticles";
import { INQUIRY_PATH, VISIT } from "@/content/site";
import { ARTICLES, getArticleBySlug, type ArticleBlock } from "@/data/articles";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { articleJsonLd } from "@/lib/structuredData";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};
  return pageMetadata({
    path: `/statii/${article.slug}`,
    title: article.seoTitle,
    description: article.description,
    type: "article",
  });
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  );
}

function ArticleBlockView({ block, lead = false }: { block: ArticleBlock; lead?: boolean }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p
          className={`text-[18px] leading-[1.8] text-slate-700 sm:text-lg ${
            lead
              ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:text-[4.5rem] first-letter:font-bold first-letter:leading-[0.8] first-letter:text-brand-900"
              : ""
          }`}
        >
          {block.text}
          {block.link ? (
            <>
              {" "}
              <Link href={block.link.href} className="font-semibold text-accent-dark underline">
                {block.link.label}
              </Link>
            </>
          ) : null}
        </p>
      );
    case "heading":
      return (
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-[1.75rem]">
            {block.text}
          </h2>
          <div className="mt-3 h-1 w-10 rounded-full bg-accent" aria-hidden />
        </div>
      );
    case "list":
      return (
        <ul className="space-y-3 text-[18px] leading-[1.8] text-slate-700 sm:text-lg">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="bg-brand-900 text-white">
                {block.head.map((cell, index) => (
                  <th key={index} className="px-2.5 py-3 font-semibold sm:px-4">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-white even:bg-slate-50">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`border-b border-slate-100 px-2.5 py-3 text-slate-700 sm:px-4 ${
                        cellIndex === 0 ? "font-semibold text-slate-900" : ""
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "closing":
      return (
        <p className="rounded-2xl border border-accent/25 bg-accent/5 p-5 text-[18px] leading-[1.8] text-slate-700 sm:p-6 sm:text-lg">
          {block.text}
        </p>
      );
    default:
      return null;
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = ARTICLES.filter((item) => item.slug !== article.slug);

  return (
    <>
      <JsonLd data={articleJsonLd(article)} />
      <InnerPageHero
        title={article.title}
        subtitle="Полезни съвети и информация от нашия екип"
        imageSrc={article.image}
      />

      <section className="bg-[var(--background)] py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-12">
            {/* LEFT — article content */}
            <div className="min-w-0">
              <article className="max-w-[680px]">
                {article.content.map((block, index) => (
                  <div key={index}>
                    {block.type === "heading" && index > 0 ? (
                      <hr className="my-8 border-t border-slate-200 sm:my-10" />
                    ) : null}
                    <div className={index === 0 ? "" : "mt-5"}>
                      <ArticleBlockView block={block} lead={index === 0} />
                    </div>
                  </div>
                ))}
              </article>
            </div>

            {/* RIGHT — sticky sidebar */}
            <aside className="lg:sticky lg:top-[80px] lg:self-start lg:h-[calc(100vh-80px)] lg:flex lg:flex-col lg:justify-center">
              <div className="flex flex-col gap-5">
                <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-5">
                  <h2 className="text-xl font-bold tracking-tight text-brand-900">Интересувате се?</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Свържете се с нас за консултация. {VISIT.free}
                  </p>
                  <Link
                    href={INQUIRY_PATH}
                    className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 hover:shadow-md"
                  >
                    Запитване за оферта
                  </Link>
                  <a
                    href="tel:+359894724164"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-accent bg-white px-6 py-3 text-sm font-semibold text-accent-dark transition hover:bg-accent-dark hover:text-white"
                  >
                    <PhoneIcon className="h-5 w-5 shrink-0" />
                    0894 724 164
                  </a>
                </div>

                <div className="rounded-3xl border-l-4 border-accent bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-5">
                  <h2 className="text-base font-bold tracking-tight text-brand-900">За Лотос 98</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Правим дограма от 1998 година. Производство, доставка и монтаж — всичко от нас.
                  </p>
                  <Link
                    href="/za-nas"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-accent-dark px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
                  >
                    Научете повече →
                  </Link>
                </div>

                <div className="rounded-3xl border border-accent bg-[#F0F9FB] p-4 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-5">
                  <h2 className="text-base font-bold tracking-tight text-brand-900">Вижте нашите цени</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Прозрачни цени без изненади — вижте ориентировъчните цени по категории.
                  </p>
                  <Link
                    href="/prices"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-accent bg-white px-6 py-3 text-sm font-semibold text-accent-dark transition hover:bg-accent-dark hover:text-white"
                  >
                    Към цените →
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Related articles */}
          {related.length > 0 ? (
            <div className="mt-16 sm:mt-20">
              <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">Прочетете още</h2>
              <div className="mt-3 h-1 w-10 rounded-full bg-accent" aria-hidden />
              <RelatedArticles articles={related} />
            </div>
          ) : null}
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-white py-14 sm:py-16" />
    </>
  );
}
