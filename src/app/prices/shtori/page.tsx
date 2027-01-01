import Image from "next/image";
import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { PvcInfoBox } from "@/components/prices/PvcInfoBox";
import { SectionHeading } from "@/components/SectionHeading";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { PRICES_VALID_NOTE, SOFIA_DELIVERY_EUR, TRANSPORT, VISIT_FEE_EUR } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

const HERO_IMAGE = PRODUCT_CATEGORY_IMAGES["shtori"];
/** Същите числа, с които смята калкулаторът за дограма. */
const { blinds, install, minGlassArea } = DOGRAMA_PRICES;
const MIN_AREA = String(minGlassArea).replace(".", ",");

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata = staticPageMetadata("/prices/shtori");

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ShtoriPricesPage() {
  return (
    <>
      <InnerPageHero
        title="Вътрешни щори – Цени"
        subtitle={`Ориентировъчни цени за вътрешни хоризонтални щори за PVC и алуминиева дограма. ${PRICES_VALID_NOTE}`}
        imageSrc={HERO_IMAGE}
      />
      <div data-price-cards hidden />

      {/* Product — Вътрешни хоризонтални щори */}
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            align="start"
            titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
          >
            Вътрешни хоризонтални щори
          </SectionHeading>

          <article className="mt-8 overflow-hidden rounded-xl border border-slate-200/80 shadow-sm">
            <div className="grid sm:grid-cols-[2fr_3fr]">
              {/* Left: image fills full card height */}
              <div className="relative h-56 overflow-hidden sm:h-full">
                <Image
                  src="/images/snimki/shtora-byala.webp"
                  alt="Бели хоризонтални щори на прозорец"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1280px) 40vw, 400px"
                />
              </div>

              {/* Right: description + price table */}
              <div className="flex flex-col justify-center border-l border-l-[#e5e7eb] bg-white p-6 sm:p-8">
                <div className="border-l-[3px] border-l-accent pl-4">
                  <p className="text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Вътрешни хоризонтални щори за PVC и алуминиева дограма с ламели с ширина{" "}
                    <span className="font-semibold">25 мм.</span>
                  </p>
                  <p className="mt-2 text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Цени без монтаж и с ДДС.
                  </p>
                  <p className="mt-2 text-base text-[#374151]" style={{ lineHeight: 1.7 }}>
                    Предлагаме и сини щори. За цената им попитайте при запитването.
                  </p>
                </div>

                <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200/80 shadow-sm">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="whitespace-nowrap border-b border-r border-slate-200 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Цвят
                        </th>
                        <th className="border-b border-slate-200 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Цена
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-200">
                        <td className="whitespace-nowrap border-r border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700">
                          Бял цвят
                        </td>
                        <td className="px-4 py-2.5 text-center tabular-nums">
                          <span className="block font-semibold text-slate-900">{blinds.white} €/м²</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="whitespace-nowrap border-r border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700">
                          Дървесен цвят
                        </td>
                        <td className="px-4 py-2.5 text-center tabular-nums">
                          <span className="block font-semibold text-slate-900">{blinds.colored} €/м²</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </article>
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

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <PvcInfoBox title="Монтаж" tone="teal">
              <p>Монтаж: <span className="font-semibold">{install.netOrBlind} €/бр.</span></p>
              <p className="mt-2">Вземане на размери в София: <span className="font-semibold">{VISIT_FEE_EUR} € за цялата поръчка</span></p>
              <p className="mt-2">Доставка в София: <span className="font-semibold">{SOFIA_DELIVERY_EUR} € за цялата поръчка</span></p>
            </PvcInfoBox>
            <PvcInfoBox title="Поръчки без монтаж" tone="slate">
              <p>
                Вземате от:{" "}
                <span className="font-semibold">Стопански двор, Горни Лозен</span>
              </p>
              <p className="mt-2">
                Позвънете за информация:{" "}
                <a href="tel:+359899859276" className="font-semibold hover:underline">
                  0899 859 276
                </a>
              </p>
            </PvcInfoBox>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 sm:p-7">
            <h3 className="text-base font-semibold uppercase tracking-wide text-amber-900/90">Забележки</h3>
            <ul className="mt-3 list-none space-y-3 text-base italic leading-relaxed text-slate-800">
              <li>* Щори под {MIN_AREA} м² се смятат за {MIN_AREA} м².</li>
              <li>* Щорите са с водачи от корда.</li>
              <li>* {TRANSPORT.sofia}</li>
              <li>* {TRANSPORT.outside}</li>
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
