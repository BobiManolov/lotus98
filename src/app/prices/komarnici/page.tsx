import Image from "next/image";
import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { PvcInfoBox } from "@/components/prices/PvcInfoBox";
import { ScrollTable } from "@/components/ScrollTable";
import { SectionHeading } from "@/components/SectionHeading";
import { KomarnitsiKalkulator } from "@/components/KomarnitsiKalkulator";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { ROLLER_REPAIR } from "@/content/netRepair";
import { INSTALL_LIMITS, PRICES_VALID_NOTE, SOFIA_DELIVERY_EUR, TRANSPORT } from "@/content/site";
import { netRange } from "@/lib/dogramaCalc";
import { NET_EXTRAS } from "@/lib/netPricing";
import { staticPageMetadata } from "@/lib/seo";

const HERO_IMAGE = PRODUCT_CATEGORY_IMAGES["komarnitsi"];

/** Най-големият размер е последният от таблицата с цени – същият, до който смята калкулаторът. */
function maxSize(type: NetType): string {
  const { maxWidth, maxHeight } = netRange(DOGRAMA_PRICES, type);
  return `Максимални размери: ${maxWidth} × ${maxHeight} мм.`;
}

const MOSQUITO_TYPES = [
  {
    title: "Статични комарници за прозорци",
    img: "/images/komarnici/statichni.webp",
    desc: "Изработени от алуминиев профил 25/17 мм и мрежа от фибростъкло. Закрепват се неподвижно от външната страна чрез рапидки. Хоризонтален делител при височина над 1200 мм.",
  },
  {
    title: "Отваряеми комарници на панти за прозорци",
    img: "/images/komarnici/panti-prozortsi.webp",
    desc: "Алуминиев профил 25/17 мм. Закрепват се от външната страна чрез панти и заключалка. Включена дръжка. Пантите, заключалката и дръжката се монтират на място при инсталацията.",
  },
  {
    title: "Отваряеми комарници на панти за врати",
    img: "/images/komarnici/panti-vrati.webp",
    desc: "Двукамерен алуминиев профил 42/17 мм. Подходящи за балконски врати. Закрепват се от външната страна чрез панти и заключалка. Хоризонтален делител при височина над 1200 мм.",
  },
  {
    title: "Ролетни комарници",
    img: "/images/komarnici/roletni.webp",
    desc: "Ролетна мрежа в алуминиева рамка, навива се в заоблена кутия. Водачи с четки направляват движението. Дебелина 40 мм. При ураганни ветрове се препоръчва прибиране.",
  },
  {
    title: "Комарници едностранно плисе",
    img: "/images/komarnici/plise-edno.webp",
    desc: `Подходящ за врати — еднокрили и двукрили с летящ делител, хармоники, фолксваген. ${maxSize("plisse")} Събира се хоризонтално в единия край.`,
  },
  {
    title: "Комарници двустранно плисе",
    img: "/images/komarnici/plise-dve.webp",
    desc: `Подходящ за врати с големи размери. ${maxSize("plisse2")} Събира се от двата края към средата. Заема много малко място в събрано положение.`,
  },
];

export const metadata = staticPageMetadata("/prices/komarnici");

export default function KomahniciPricesPage() {
  return (
    <>
      <InnerPageHero
        title="Комарници – Цени"
        subtitle={`Ориентировъчни стандартни цени за София. Крайната оферта зависи от размери, вид и конфигурация. ${PRICES_VALID_NOTE}`}
        imageSrc={HERO_IMAGE}
      />

      {/* Types of mosquito nets */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Видове комарници
          </SectionHeading>
          <p className="mt-5 rounded-xl border border-red-200/80 bg-red-50/70 px-4 py-3 text-base font-semibold leading-relaxed text-red-800">
            {INSTALL_LIMITS.nets}
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {MOSQUITO_TYPES.map((t) => (
              <article
                key={t.title}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm"
              >
                <div className="border-b border-slate-200/80 px-6 py-3">
                  <h3 className="text-center text-xl font-bold leading-snug text-slate-900">{t.title}</h3>
                </div>
                <div className="grid flex-1 sm:grid-cols-[2fr_3fr]">
                  <div className="flex items-center justify-center bg-white py-4 sm:min-h-[340px] sm:py-0">
                    <Image
                      src={t.img}
                      alt={t.title}
                      width={400}
                      height={400}
                      loading="lazy"
                      className="h-64 w-[95%] object-contain sm:h-80"
                      sizes="(max-width: 640px) 90vw, 300px"
                    />
                  </div>
                  <div className="flex flex-col justify-center border-[#e5e7eb] bg-white p-6 max-sm:border-t sm:border-l">
                    <div className="border-l-[3px] border-l-accent pl-4">
                      <p className="text-base text-[#374151]" style={{ lineHeight: 1.7 }}>{t.desc}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <KomarnitsiKalkulator />

      {/* Available colors */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl bg-white px-8 py-3 shadow-[0_4px_18px_rgba(15,23,42,0.06)]">
            <h3 className="text-base font-semibold text-[#1e2a3a]">Налични цветове</h3>
            <div className="mt-3 flex flex-wrap justify-start gap-x-4 gap-y-4 pt-6 sm:gap-x-5 sm:gap-y-4">
              {[
                { label: "бял", swatchClass: "bg-[#FFFFFF] border-slate-200/90" },
                { label: "златен дъб", swatchClass: "bg-[#C4A35A]" },
                { label: "орех", swatchClass: "bg-[#7B4F2E]" },
                { label: "тъмен дъб", swatchClass: "bg-[#3B2314]" },
                { label: "махагон", swatchClass: "bg-[#6B1A1A]" },
                { label: "антрацитно сиво", swatchClass: "bg-[#4A4F55]" },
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
        </div>
      </section>

      {/* Repair — static & hinge */}
      <section className="border-t border-slate-200/80 bg-[var(--background)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Ремонт на статични и на панти комарници
          </SectionHeading>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <PvcInfoBox title="Смяна на мрежа" tone="teal">
              <p>10 €/м²</p>
              <p className="mt-1">плюс 10 €/бр.</p>
            </PvcInfoBox>
            <PvcInfoBox title="Смяна на части и уплътнение" tone="amber">
              <p>Смяна на части (панта, шнапер, дръжка, магнит, сглобка):</p>
              <p className="mt-1 font-semibold">1 €/бр.</p>
              <p className="mt-2">Смяна на гумено уплътнение:</p>
              <p className="mt-1 font-semibold">1,50 €/бр.</p>
            </PvcInfoBox>
            <PvcInfoBox title="Вземане и връщане" tone="slate">
              <p>Вземане: 20 € за цялата поръчка</p>
              <p className="mt-2">Връщане: 20 € за цялата поръчка</p>
            </PvcInfoBox>
          </div>
        </div>
      </section>

      {/* Repair — roller price table + notes */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Ремонт на ролетни комарници
          </SectionHeading>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Цени за смяна на мрежа на вертикални ролетни комарници с ДДС.
          </p>

          <ScrollTable label="Цени за смяна на мрежа на ролетни комарници" className="mt-6">
            <table className="w-full min-w-[900px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border-b border-r border-slate-200 px-3 py-3 text-left sm:whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Височина \ Ширина
                  </th>
                  {ROLLER_REPAIR.widths.map((w) => (
                    <th
                      key={w}
                      className="border-b border-r border-slate-200 px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 last:border-r-0"
                    >
                      {w} мм
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap border-b border-r border-slate-200 px-3 py-3 text-xs font-semibold text-slate-700">
                    до 1600 мм
                  </td>
                  {ROLLER_REPAIR.upTo1600.map((eur, i) => (
                    <td
                      key={i}
                      className="border-b border-r border-slate-200 whitespace-nowrap px-3 py-2.5 text-center tabular-nums last:border-r-0"
                    >
                      <span className="block font-semibold text-slate-900">{eur} €</span>
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3 text-xs font-semibold text-slate-700">
                    над 1600 мм
                  </td>
                  {ROLLER_REPAIR.over1600.map((eur, i) => (
                    <td
                      key={i}
                      className="border-r border-slate-200 whitespace-nowrap px-3 py-2.5 text-center tabular-nums last:border-r-0"
                    >
                      <span className="block font-semibold text-slate-900">{eur} €</span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </ScrollTable>

          <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-slate-900">Допълнителни условия</h3>
            <ul className="mt-3 space-y-2 text-base leading-relaxed text-slate-700">
              <li className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <span>Вземане на комарници от адрес в София</span>
                <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">20 € за цялата поръчка</span>
              </li>
              <li className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <span>Доставка на комарници в София</span>
                <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">{SOFIA_DELIVERY_EUR} € за цялата поръчка</span>
              </li>
              <li className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                <span>Монтаж (при 100% аванс)</span>
                <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-slate-900">{NET_EXTRAS.install} €/бр.</span>
              </li>
            </ul>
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

      <CtaStrip variant="services" sectionClassName="bg-[#f8f9fa] py-14 sm:py-16" />
    </>
  );
}
