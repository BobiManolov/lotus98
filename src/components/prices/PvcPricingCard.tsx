import type { PvcBrandPrices, PvcPricingCardData } from "@/content/pvcPricesPageData";
import { PvcWindowDiagram } from "@/components/prices/PvcWindowDiagram";

const CARD_SECTION_LABEL_CLASS = "text-base font-bold uppercase tracking-wide text-slate-900";

const BRANDS = [
  { key: "viva", name: "Вива пласт" },
  { key: "aluplast", name: "Aluplast" },
] as const;
const COLORS = [
  { key: "white", label: "бял, с монтаж" },
  { key: "colored", label: "декор, с монтаж" },
] as const;

/** Цените на двете марки в бяло и декор – еднакво за прозорците и за вратите. */
export function PvcBrandPriceList({ prices }: { prices: PvcBrandPrices }) {
  return (
    <div className="space-y-3">
      {BRANDS.map((brand) => (
        <div key={brand.key} className="border-slate-100 not-first:border-t not-first:pt-3">
          <p className="text-base font-bold text-slate-900">{brand.name}</p>
          <dl className="mt-2 space-y-1.5 text-base">
            {COLORS.map((color) => (
              <div key={color.key} className="flex flex-wrap justify-between gap-x-2 gap-y-0.5">
                <dt className="text-slate-600">{color.label}</dt>
                <dd className="font-semibold tabular-nums text-slate-900">{prices[brand.key][color.key]} €</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

export function PvcPricingCard({ card }: { card: PvcPricingCardData }) {
  return (
    <article
      data-pricing-card-id={card.id}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/[0.03] transition-shadow duration-300 hover:shadow-md"
    >
      <div className="border-b border-slate-100 bg-slate-50/50 p-4">
        <PvcWindowDiagram {...card.diagram} />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <h3 className={card.title ? "text-base font-bold leading-snug text-slate-900" : "sr-only"}>
          {card.title ?? "Прозорец"}
          <span className="sr-only">: {card.dimensionsDisplay}</span>
        </h3>
        <PvcBrandPriceList prices={card.prices} />

        <div className="mt-auto min-h-[196px] border-t border-slate-100 pt-4">
          <p className={CARD_SECTION_LABEL_CLASS}>Допълнителни аксесоари</p>
          <ul className="mt-2 space-y-1.5 text-base text-slate-700">
            {card.accessories.map((row) => (
              <li
                key={row.label}
                className="flex justify-between gap-x-3 border-b border-slate-50 pb-1.5 last:border-0 last:pb-0"
              >
                <span className="min-w-0 flex-1 text-slate-600">
                  {row.label.replace(/ мм/g, "\u00a0мм")}
                  {row.note ? <span className="block text-xs text-slate-500">{row.note}</span> : null}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-900">{row.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
