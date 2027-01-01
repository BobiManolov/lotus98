import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { PvcInfoBox } from "@/components/prices/PvcInfoBox";
import { SectionHeading } from "@/components/SectionHeading";
import { StaklopaketiPriceTable } from "@/components/StaklopaketiPriceTable";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { EXTRA_FEES, EXTRA_FEE_NOTES } from "@/content/staklopaketi";
import { INSTALL_LIMITS, PRICES_VALID_FROM, SOFIA_DELIVERY_EUR, TRANSPORT, VISIT_FEE_EUR } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

const HERO_IMAGE = PRODUCT_CATEGORY_IMAGES["staklopaketi"];
const { install } = DOGRAMA_PRICES;

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata = staticPageMetadata("/prices/staklopaketi");

// ── Page ──────────────────────────────────────────────────────────────────────

export default function StaklopaketiPricesPage() {
  return (
    <>
      <InnerPageHero
        title="Стъклопакети и стъкла – Цени"
        subtitle="Ценова листа · Цени с ДДС · Лотос 98 ООД"
        imageSrc={HERO_IMAGE}
      />
      <div data-price-cards hidden />

      {/* Interactive price table — client component */}
      <StaklopaketiPriceTable />

      {/* Additional fees */}
      <section className="border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Допълнителни такси
          </SectionHeading>

          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200/80 bg-white shadow-sm">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border-b border-r border-slate-200 px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Описание
                  </th>
                  <th className="border-b border-slate-200 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                    €
                  </th>
                </tr>
              </thead>
              <tbody>
                {EXTRA_FEES.map((fee, i) => (
                  <tr
                    key={fee.description}
                    className={i < EXTRA_FEES.length - 1 ? "border-b border-slate-200" : ""}
                  >
                    <td className="border-r border-slate-200 px-5 py-3 text-base text-slate-800 max-sm:px-3">
                      {fee.description}
                    </td>
                    <td className="px-4 py-3 text-center text-base tabular-nums font-semibold text-slate-900 max-sm:px-2.5 sm:whitespace-nowrap">
                      {/* На телефон цената се пренася само между отделните числа. */}
                      {fee.eur.split(" / ").map((part, n, parts) => (
                        <span key={n}>
                          <span className="whitespace-nowrap">{n < parts.length - 1 ? `${part} /` : part}</span>{" "}
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 sm:p-6">
            <h3 className="text-base font-semibold uppercase tracking-wide text-amber-900/90">
              Забележки
            </h3>
            <ul className="mt-3 list-none space-y-2 text-base italic leading-relaxed text-slate-800">
              {EXTRA_FEE_NOTES.map((note) => (
                <li key={note}>* {note}</li>
              ))}
            </ul>
          </div>

          {/* Warning banner */}
          <div className="mt-5 rounded-2xl border border-red-200/80 bg-red-50/70 px-6 py-5 sm:px-8 sm:py-6">
            <div className="flex flex-col gap-3 items-center sm:flex-row sm:gap-4">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600"
                aria-hidden
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path
                    fillRule="evenodd"
                    d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <p className="text-base font-semibold leading-relaxed text-red-800">
                {INSTALL_LIMITS.glass}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Installation & service */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Монтаж, транспорт и условия
          </SectionHeading>
          <p className="mt-3 text-base text-slate-600">Цените на услугите са с ДДС и са валидни от {PRICES_VALID_FROM}</p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <PvcInfoBox title="Смяна на стъклопакет" tone="teal">
              <p>
                До 1,5 м²:{" "}
                <span className="font-semibold">{install.glassSmall} €/бр.</span>
              </p>
              <p className="mt-2">
                Над 1,5 м²:{" "}
                <span className="font-semibold">{install.glassLarge} €/бр.</span>
              </p>
            </PvcInfoBox>

            <PvcInfoBox title="Качване по стълби (без асансьор)" tone="amber">
              <p>
                Две стъкла: <span className="font-semibold">{install.liftDouble} €/м² на етаж</span>
              </p>
              <p className="mt-2">
                Три стъкла: <span className="font-semibold">{install.liftTriple} €/м² на етаж</span>
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Първият етаж не се брои. Пример: стъклопакет с две стъкла, 1,5 м², до 4-ти етаж
                = 1,5 × {install.liftDouble} × 3 ={" "}
                <span className="whitespace-nowrap font-semibold text-slate-700">{(1.5 * install.liftDouble * 3).toFixed(2).replace(".", ",")} €</span>
              </p>
            </PvcInfoBox>

            <PvcInfoBox title="Вземане на размери и доставка" tone="slate">
              <p>
                Вземане на размери:{" "}
                <span className="font-semibold">{VISIT_FEE_EUR} €</span> за цялата поръчка
              </p>
              <p className="mt-2">
                Транспорт в София:{" "}
                <span className="font-semibold">{SOFIA_DELIVERY_EUR} €</span> за цялата поръчка
              </p>
              <p className="mt-2">
                {TRANSPORT.outside}
              </p>
              <p className="mt-2">
                При поръчка без монтаж — вземате от:{" "}
                <span className="font-semibold">Стопански двор, Горни Лозен</span>
              </p>
            </PvcInfoBox>
          </div>

          <p className="mt-8 text-center">
            <Link
              href="/prices"
              className="text-sm font-semibold text-accent-dark transition-colors hover:underline"
            >
              ← Към всички категории цени
            </Link>
          </p>
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-[var(--background)] py-14 sm:py-16" />
    </>
  );
}
