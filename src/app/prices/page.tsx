import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { ProductCategoryCard } from "@/components/ProductCategoryCard";
import { SectionHeading } from "@/components/SectionHeading";
import { getPricesCategoriesForCards, PRICES_OVERVIEW_SUBTITLE } from "@/content/pricesPage";
import { PRICES_VALID_NOTE, PVC_CALCULATOR_PATH } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/prices");

export default function PricesOverviewPage() {
  const categories = getPricesCategoriesForCards();

  return (
    <>
      <InnerPageHero
        title="Цени"
        subtitle={`${PRICES_OVERVIEW_SUBTITLE}. ${PRICES_VALID_NOTE}`}
        imageSrc="/images/snimki/hero-ceh.webp"
      />

      <section className="relative z-10 overflow-hidden bg-gradient-to-b from-[var(--background)] via-white to-slate-50/80 py-16 sm:py-20">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200/90 to-transparent"
          aria-hidden
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="start"
            titleClassName="max-w-4xl text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Категории
          </SectionHeading>
          <p className="mt-3 max-w-2xl text-sm font-normal leading-relaxed text-slate-600 sm:text-base">
            Изберете категория, за да видите ориентировъчни цени. Финалната оферта зависи от размери, конфигурация и
            монтаж.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:mt-12 lg:grid-cols-3 lg:gap-7">
            <Link
              href={PVC_CALCULATOR_PATH}
              className="group col-span-full flex flex-col items-start gap-5 rounded-3xl bg-brand-900 p-6 text-white shadow-md outline-none transition-colors hover:bg-brand-800 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span>
                <span className="block text-xl font-bold sm:text-2xl">Сметнете цената по ваши размери</span>
                <span className="mt-2 block max-w-2xl text-base leading-relaxed text-white/85">
                  Калкулатор за PVC и алуминиева дограма: профил, стъклопакет, комарници, первази и монтаж. Съберете всичко
                  в една оферта и я запазете като PDF.
                </span>
              </span>
              <span className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-white px-6 text-base font-semibold text-brand-900">
                Към калкулатора
              </span>
            </Link>
            {categories.map((c) => (
              <ProductCategoryCard key={c.slug} category={c} linkPurpose="prices" />
            ))}
          </div>
        </div>
      </section>

      <CtaStrip variant="services" />
    </>
  );
}
