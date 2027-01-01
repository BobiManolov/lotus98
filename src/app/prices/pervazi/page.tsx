import Image from "next/image";
import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { PvcInfoBox } from "@/components/prices/PvcInfoBox";
import { ScrollTable } from "@/components/ScrollTable";
import { SectionHeading } from "@/components/SectionHeading";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { DOGRAMA_PRICES, type DogramaColor } from "@/content/dogramaPrices";
import { INSTALL_LIMITS, PRICES_VALID_NOTE, SOFIA_DELIVERY_EUR, TRANSPORT, VISIT_FEE_EUR } from "@/content/site";
import type { SillKey } from "@/lib/dogramaCalc";
import { SILL_INSTALL_PER_METER, sillPerMeter } from "@/lib/pagePrices";
import { staticPageMetadata } from "@/lib/seo";

const HERO_IMAGE = PRODUCT_CATEGORY_IMAGES["pervazi"];
// ── Price data ────────────────────────────────────────────────────────────────

/** Цените на метър са от калкулатора за дограма. Перваз до 190 мм се реже от перваз 200 мм. */
const row = (label: string, key: SillKey, ids: string[], color: DogramaColor) => ({
  label,
  eurs: ids.map((id) => sillPerMeter(key, id, color)),
});
const priceTable = (key: SillKey, ids: string[]) => [
  row("Бял цвят", key, ids, "white"),
  row("Дървесен цвят", key, ids, "colored"),
];

const PVC_WIDTHS = ["до 190 мм", "200 мм", "250 мм", "300 мм"];
const PVC_ROWS = priceTable("internal", ["200", "200", "250", "300"]);

const AL_IDS = ["100", "150", "200", "250"];
const AL_WIDTHS = AL_IDS.map((id) => `${id} мм`);
const AL_ROWS = priceTable("external", AL_IDS);
const CANOPY_ROWS = priceTable("canopy", AL_IDS);

// ── Shared sub-components ─────────────────────────────────────────────────────


function PriceTable({ label, widths, rows }: { label: string; widths: string[]; rows: { label: string; eurs: number[] }[] }) {
  return (
    <ScrollTable label={label} className="mt-6">
      <table className="w-full border-collapse text-base">
        <thead>
          <tr className="bg-slate-50">
            <th className="whitespace-nowrap border-b border-r border-slate-200 px-2 sm:px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ширина
            </th>
            {widths.map((w) => (
              <th
                key={w}
                className="border-b border-r border-slate-200 px-2 sm:px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 last:border-r-0"
              >
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={row.label}
              className={ri < rows.length - 1 ? "border-b border-slate-200" : ""}
            >
              <td className="border-r border-slate-200 px-2 py-3 text-xs sm:whitespace-nowrap sm:px-4 font-semibold text-slate-700">
                {row.label}
              </td>
              {row.eurs.map((e, i) => (
                <td key={i} className="border-r border-slate-200 whitespace-nowrap px-1 sm:px-4 py-2.5 text-center tabular-nums last:border-r-0">
                  <span className="block whitespace-nowrap font-semibold text-slate-900">{e} €/м</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollTable>
  );
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata = staticPageMetadata("/prices/pervazi");

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PervaziKozirkiPricesPage() {
  return (
    <>
      <InnerPageHero
        title="Первази и козирки – Цени"
        subtitle={`Ориентировъчни стандартни цени за София. Крайната оферта зависи от ширина, материал и монтаж. ${PRICES_VALID_NOTE}`}
        imageSrc={HERO_IMAGE}
      />

      {/* Product 1 — PVC interior window sill */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Вътрешна PVC подпрозоречна пола
          </SectionHeading>

          <article className="mt-8 overflow-hidden rounded-xl border border-slate-200/80 shadow-sm">
            <div className="grid sm:grid-cols-[2fr_3fr]">
              <div className="relative h-56 overflow-hidden sm:h-full bg-slate-50">
                <Image
                  src="/images/snimki/pervaz-vatreshen.webp"
                  alt="Бял вътрешен PVC перваз под прозорец"
                  fill
                  loading="lazy"
                  className="object-cover object-[80%_50%]"
                  sizes="(max-width: 1280px) 40vw, 400px"
                />
              </div>
              <div className="flex flex-col justify-center border-l border-l-[#e5e7eb] bg-white p-6 sm:p-8">
                <div className="border-l-[3px] border-l-accent pl-4">
                  <p className="text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Вътрешните PVC поли предпазват стената от прах и конденз.{" "}
                    <span className="font-semibold">Не могат да се монтират на по-късен етап</span> — рамката трябва да
                    стъпи върху полата по време на монтажа на дограмата.
                  </p>
                  <p className="mt-3 text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Изработват се от PVC профили с ширина <span className="font-semibold">200 мм, 250 мм или 300 мм.</span>{" "}
                    Ефективната ширина се намалява с 60–70 мм, скрити под рамката на прозореца. Поли под 200 мм се режат
                    надлъжно от 200 мм пола. Дебелина при всички ширини: <span className="font-semibold">20 мм.</span>
                  </p>
                  <p className="mt-3 text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Полата разполага с горен гребен, който влиза между ребрата на рамката за по-добро уплътнение.
                  </p>
                  <p className="mt-3 text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    При монтаж на PVC пола челно към дограмата може да е по-удачно полата да се изработи от камък — обсъдете с нас при запитване.
                  </p>
                  <p className="mt-4 text-base font-semibold leading-relaxed text-red-800">
                    {INSTALL_LIMITS.internalSill}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <PriceTable label="Цени на вътрешни PVC первази" widths={PVC_WIDTHS} rows={PVC_ROWS} />

          <p className="mt-4 text-base text-slate-600">
            * Цената на комплект капачки за PVC перваз е <span className="font-semibold">5 €</span>
          </p>
        </div>
      </section>

      {/* Product 2 — Aluminium exterior window sill */}
      <section className="border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Външна алуминиева подпрозоречна пола
          </SectionHeading>

          <article className="mt-8 overflow-hidden rounded-xl border border-slate-200/80 shadow-sm">
            <div className="grid sm:grid-cols-[2fr_3fr]">
              <div className="h-56 overflow-hidden sm:h-72 bg-white">
                <Image
                  src="/images/snimki/pervaz-vanshen.webp"
                  alt="Бял алуминиев перваз, монтиран отвън под прозорец"
                  width={500}
                  height={288}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center border-l border-l-[#e5e7eb] bg-white p-6 sm:p-8">
                <div className="border-l-[3px] border-l-accent pl-4">
                  <p className="text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Изработват се от алуминиев профил с ширина{" "}
                    <span className="font-semibold">100, 150, 200 и 250 мм.</span> Предпазват стената от дъжд и сняг.
                    Могат да се монтират на по-късен етап.
                  </p>
                  <p className="mt-3 text-base italic text-slate-500">Нямаме капачки за алуминиеви поли.</p>
                </div>
              </div>
            </div>
          </article>

          <PriceTable label="Цени на външни алуминиеви первази" widths={AL_WIDTHS} rows={AL_ROWS} />
        </div>
      </section>

      {/* Product 3 — Aluminium canopy */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Алуминиева козирка
          </SectionHeading>

          <article className="mt-8 overflow-hidden rounded-xl border border-slate-200/80 shadow-sm">
            <div className="grid sm:grid-cols-[2fr_3fr]">
              <div className="h-56 overflow-hidden sm:h-72 bg-slate-50">
                <Image
                  src="/images/snimki/kozirki.webp"
                  alt="Алуминиеви профили в бордо, кафяво, зелено и бяло"
                  width={500}
                  height={288}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center border-l border-l-[#e5e7eb] bg-white p-6 sm:p-8">
                <div className="border-l-[3px] border-l-accent pl-4">
                  <p className="text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Алуминиеви козирки с ширини <span className="font-semibold text-slate-900">100, 150, 200 и 250 мм.</span> Подходящи за тераси или когато прозорецът е монтиран във външната страна на стената. Най-добре е да се поръчат заедно с дограмата.
                  </p>
                  <p className="mt-4 text-base font-semibold leading-relaxed text-red-800">
                    {INSTALL_LIMITS.canopy}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <PriceTable label="Цени на алуминиеви козирки" widths={AL_WIDTHS} rows={CANOPY_ROWS} />
        </div>
      </section>

      {/* Installation & service notes */}
      <section className="border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Монтаж, транспорт и условия
          </SectionHeading>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <PvcInfoBox title="Монтаж на алуминиеви поли" tone="teal">
              <p>Снемане на размери: <span className="font-semibold">{VISIT_FEE_EUR} €</span></p>
              <p className="mt-2">Транспорт в София:</p>
              <p className="mt-1 font-semibold">{SOFIA_DELIVERY_EUR} € за цялата поръчка</p>
              <p className="mt-2">Монтаж: <span className="font-semibold">{SILL_INSTALL_PER_METER} €/л.м.</span></p>
            </PvcInfoBox>
            <PvcInfoBox title="Допълнителни услуги" tone="amber">
              <p>Рязане под 45°: <span className="font-semibold">30 €</span></p>
              <p className="mt-2">Сваляне и монтаж на стъклопакет до 1,5 м²: <span className="font-semibold">{DOGRAMA_PRICES.install.glassSmall} €/бр.</span></p>
              <p className="mt-2">Сваляне и монтаж на стъклопакет над 1,5 м²: <span className="font-semibold">{DOGRAMA_PRICES.install.glassLarge} €/бр.</span></p>
            </PvcInfoBox>
            <PvcInfoBox title="Поръчки без монтаж" tone="slate">
              <p>
                Вземате от:{" "}
                <span className="font-semibold">Стопански двор, Горни Лозен</span>
              </p>
              <p className="mt-2">
                Позвънете за наличност:{" "}
                <a href="tel:+359899859276" className="font-semibold hover:underline">
                  0899 859 276
                </a>
              </p>
              <p className="mt-2 text-base text-slate-700">
                {INSTALL_LIMITS.canopy}
              </p>
            </PvcInfoBox>
          </div>

          <div className="mt-6 rounded-2xl border border-red-200/80 bg-red-50/70 px-6 py-5 sm:px-8 sm:py-6">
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
              <div>
                <p className="text-base font-semibold leading-relaxed text-red-800">
                  {INSTALL_LIMITS.sills}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white px-8 py-6 shadow-[0_4px_18px_rgba(15,23,42,0.06)]">
            <h3 className="text-base font-semibold text-[#1e2a3a]">Налични цветове за PVC поли</h3>
            <div className="mt-3 flex flex-wrap justify-start gap-x-4 gap-y-4 pt-4 sm:gap-x-5 sm:gap-y-4">
              {[
                { label: "бял", swatchClass: "bg-[#FFFFFF] border-slate-200/90" },
                { label: "златен дъб", swatchClass: "bg-[#C4A35A]" },
                { label: "орех", swatchClass: "bg-[#8B5E3C]" },
                { label: "тъмен дъб", swatchClass: "bg-[#3B1F0E]" },
                { label: "махагон", swatchClass: "bg-[#7B1D1D]" },
              ].map((c) => (
                <div key={c.label} className="group flex w-[108px] flex-col items-center gap-2.5 text-center">
                  <div
                    className={`h-[56px] w-[56px] rounded-[12px] border border-slate-200/90 shadow-[0_3px_10px_rgba(15,23,42,0.10)] ring-1 ring-slate-900/[0.04] transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.02] group-hover:shadow-[0_8px_16px_rgba(15,23,42,0.14)] ${c.swatchClass}`}
                    aria-hidden
                  />
                  <span className="text-base font-semibold leading-tight tracking-[0.01em] text-slate-800">
                    {c.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 sm:p-7">
            <h3 className="text-base font-semibold uppercase tracking-wide text-amber-900/90">Забележки</h3>
            <ul className="mt-3 list-none space-y-3 text-base italic leading-relaxed text-slate-800">
              <li>* {TRANSPORT.sofia}</li>
              <li>
                * {TRANSPORT.outside}
              </li>
            </ul>
          </div>

          <p className="mt-8 text-center">
            <Link href="/prices" className="text-sm font-semibold text-accent-dark transition-colors hover:underline">
              ← Към всички категории цени
            </Link>
          </p>
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-white py-14 sm:py-16" />
    </>
  );
}
