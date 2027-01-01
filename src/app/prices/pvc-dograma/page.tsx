import Link from "next/link";
import { AboutSectionNav } from "@/components/AboutSectionNav";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { PvcCalculatorPlaceholder } from "@/components/prices/PvcCalculatorPlaceholder";
import { PvcInfoBox } from "@/components/prices/PvcInfoBox";
import { PvcBrandPriceList, PvcPricingCard } from "@/components/prices/PvcPricingCard";
import { SectionHeading } from "@/components/SectionHeading";
import {
  PVC_COLOR_SWATCHES,
  PVC_DOOR_CARDS,
  PVC_GLAZING_SURCHARGES,
  PVC_NOTES,
  PVC_PRICE_INCLUDES,
  PVC_PRICING_CARDS,
  PVC_TWO_WAY_MECHANISM,
  type PvcRectangleDiagram,
} from "@/content/pvcPricesPageData";
import { PvcWindowDiagram } from "@/components/prices/PvcWindowDiagram";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { PRICES_VALID_NOTE, PVC_CALCULATOR_PATH } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

const HERO_IMAGE = PRODUCT_CATEGORY_IMAGES["pvc-dograma"];

const HERO_SUBTITLE =
  "Ориентировъчни стандартни цени за София. Крайната оферта зависи от размери, конфигурация, цвят, стъклопакет и монтаж. " +
  PRICES_VALID_NOTE;

const SUBNAV = [
  { href: "#prozortsi", label: "Прозорци" },
  { href: "#vrati", label: "Врати" },
  { href: "#tsvetove", label: "Цветове" },
  { href: "#usloviya", label: "Условия" },
] as const;

export const metadata = staticPageMetadata("/prices/pvc-dograma");

export default function PvcPricesPage() {
  return (
    <>
      <InnerPageHero title="PVC дограма – Цени" subtitle={HERO_SUBTITLE} imageSrc={HERO_IMAGE} />
      <div data-price-cards hidden />
      <AboutSectionNav items={SUBNAV} action={{ href: PVC_CALCULATOR_PATH, label: "Калкулатор" }} />

      <section id="prozortsi" className="scroll-mt-[calc(var(--site-header-h)+var(--section-nav-h))] border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Външни PVC прозорци
          </SectionHeading>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {PVC_PRICING_CARDS.map((card) => (
              <PvcPricingCard key={card.id} card={card} />
            ))}
          </div>
        </div>
      </section>

      <section id="vrati" className="scroll-mt-[calc(var(--site-header-h)+var(--section-nav-h))] border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Външни PVC врати
          </SectionHeading>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {PVC_DOOR_CARDS.map((door) => {
              const diagram: PvcRectangleDiagram = {
                shape: "rectangle",
                widthMm: door.widthMm,
                heightMm: 1400,
                diagramDimWidthMm: door.widthMm,
                diagramDimHeightMm: door.heightMm,
                panels: [{ type: "opening", openingStyle: "tilt-turn" }],
                leftPaneOfTwoPaneTotalWidthMm: door.diagramRefTotal,
              };
              return (
                <article
                  key={door.widthMm}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/[0.03] transition-shadow duration-300 hover:shadow-md"
                >
                  <div className="border-b border-slate-100 bg-slate-50/50 p-4">
                    <PvcWindowDiagram {...diagram} />
                  </div>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="mb-4 text-base font-bold leading-snug text-slate-900">Врата с брава</h3>
                    <PvcBrandPriceList prices={door.prices} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="tsvetove" className="scroll-mt-[calc(var(--site-header-h)+var(--section-nav-h))] border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)] lg:items-center lg:gap-8">
            <div className="lg:self-start">
              <SectionHeading align="start" titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Налични цветове
              </SectionHeading>
              <div className="mt-8 flex flex-wrap justify-start gap-x-1 gap-y-4">
                {PVC_COLOR_SWATCHES.map((c) => (
                  <div key={c.label} className="group flex w-[96px] flex-col items-center gap-2.5 text-center">
                    <div
                      className={`h-[62px] w-[62px] rounded-[12px] border border-slate-200/90 shadow-[0_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.02] group-hover:shadow-[0_10px_20px_rgba(15,23,42,0.12)] ${c.swatchClass}`}
                      aria-hidden
                    />
                    <span className="text-base font-semibold leading-tight text-slate-800">
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex lg:justify-end">
              <PvcCalculatorPlaceholder />
            </div>
          </div>
        </div>
      </section>

      <section id="usloviya" className="scroll-mt-[calc(var(--site-header-h)+var(--section-nav-h))] border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Допълнителни условия, оскъпявания и информация
          </SectionHeading>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <PvcInfoBox title="Оскъпяване за стъклопакет" tone="teal">
              <ul className="space-y-2">
                {PVC_GLAZING_SURCHARGES.map((row) => (
                  <li key={row.label} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="text-slate-700">{row.label}</span>
                    <span className="whitespace-nowrap shrink-0 font-semibold tabular-nums text-slate-900">{row.value}</span>
                  </li>
                ))}
              </ul>
            </PvcInfoBox>
            <PvcInfoBox title="Двуосов механизъм" tone="slate">
              <p className="text-base font-semibold tabular-nums text-slate-900">{PVC_TWO_WAY_MECHANISM}</p>
            </PvcInfoBox>
          </div>
          <div className="mt-8 space-y-6">
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-7">
              <h3 className="text-base font-semibold uppercase tracking-wide text-slate-500">Цената с монтаж включва</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-800">{PVC_PRICE_INCLUDES}</p>
            </div>
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 sm:p-7">
              <h3 className="text-base font-semibold uppercase tracking-wide text-amber-900/90">Забележки</h3>
              <ul className="mt-3 list-none space-y-3 text-base italic leading-relaxed text-slate-800">
                <li>* Всички цени са с монтаж, при 100% аванс. Декорът е дървесен цвят или антрацитно сиво.</li>
                <li>* Комарниците и первазите под чертежите са бели, с монтаж. Комарникът е за размера на отварящото се крило.</li>
                {PVC_NOTES.map((note) => (
                  <li key={note}>* {note}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-8 text-center">
            <Link href="/prices" className="text-sm font-semibold text-accent-dark transition-colors hover:underline">
              ← Към всички категории цени
            </Link>
          </p>
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-[#f8f9fa] py-14 sm:py-16" />
    </>
  );
}
