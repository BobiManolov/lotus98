import Link from "next/link";
import { DogramaKalkulator } from "@/components/dograma/DogramaKalkulator";
import { InnerPageHero } from "@/components/InnerPageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { DOGRAMA_DISCLAIMER, DOGRAMA_TITLE } from "@/content/dogramaTexts";
import { PRODUCT_CATEGORY_IMAGES } from "@/content/productCategoryImages";
import { CONTACTS, JOINTS, LEAD_TIME, VISIT, WARRANTY } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/pvc-kalkulator");

const NOTES = [
  { title: "Важи писмената оферта", text: DOGRAMA_DISCLAIMER },
  { title: "Оглед", text: `${VISIT.free} ${VISIT.fee}` },
  { title: "Срок", text: LEAD_TIME.sentence },
  { title: "Монтаж", text: `${JOINTS.sealing} ${JOINTS.plastering}` },
  { title: "Гаранция", text: WARRANTY.short },
];

export default function PvcCalculatorPage() {
  const phone = CONTACTS.officeLozenets.phones[0];
  return (
    <>
      <InnerPageHero
        title={DOGRAMA_TITLE}
        subtitle="Въведете размерите и веднага вижте ориентировъчна цена. Съберете всички прозорци и врати в една оферта."
        imageSrc={PRODUCT_CATEGORY_IMAGES["pvc-dograma"]}
      />
      <DogramaKalkulator />
      <section className="border-t border-slate-200/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Добре е да знаете
          </SectionHeading>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {NOTES.map((n) => (
              <div key={n.title}>
                <dt className="text-base font-bold text-slate-900">{n.title}</dt>
                <dd className="mt-1 text-base leading-relaxed text-slate-700">{n.text}</dd>
              </div>
            ))}
            <div>
              <dt className="text-base font-bold text-slate-900">Не сте сигурни какво да изберете?</dt>
              <dd className="mt-1 text-base leading-relaxed text-slate-700">
                Обадете се на{" "}
                <a href={`tel:+359${phone.replace(/\s/g, "").slice(1)}`} className="font-semibold text-accent-dark underline underline-offset-4">
                  {phone}
                </a>{" "}
                или вижте{" "}
                <Link href="/prices/pvc-dograma" className="font-semibold text-accent-dark underline underline-offset-4">
                  примерните цени за PVC дограма
                </Link>
                .
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
