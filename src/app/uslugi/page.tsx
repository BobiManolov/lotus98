import Link from "next/link";
import { CtaStrip } from "@/components/CtaStrip";
import { EuGuaranteeNotice } from "@/components/EuGuaranteeNotice";
import { InnerPageHero } from "@/components/InnerPageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { LEGAL_GUARANTEE } from "@/content/legal";
import { JOINTS, LEAD_TIME, SERVICE_RADIUS_KM, VISIT, WARRANTY } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/uslugi");

const PROCESS_STEPS = [
  {
    title: "Консултация с начална оферта",
    description: "Обсъждаме Вашите нужди по телефон, имейл или Viber и даваме ориентировъчна цена. Безплатно, без ангажимент.",
  },
  {
    title: "Оглед на място",
    description: `Посещаваме обекта за точни размери и уточняване на детайлите. ${VISIT.free} ${VISIT.fee}`,
  },
  {
    title: "Финална оферта",
    description: "Изготвяме точна оферта според проекта и избраните решения. Можете да я получите по имейл или на място в офиса.",
  },
  {
    title: "Сключване на договор",
    description: "Уточняваме срокове, параметри и всички важни детайли. Плащането е 50% депозит при подписване, или 100% с 5% отстъпка.",
  },
  {
    title: "Изработка",
    description: `Произвеждаме продуктите по поръчка в собствен цех. ${LEAD_TIME.sentence}`,
  },
  {
    title: "Доставка и монтаж",
    description: `Доставяме и монтираме професионално с наш екип. ${JOINTS.sealing} ${JOINTS.plastering} Работим в радиус до ${SERVICE_RADIUS_KM} км от София, понеделник–петък, 09:30–17:00.`,
  },
  {
    title: "Гаранционна поддръжка",
    description: WARRANTY.short,
  },
] as const;

const EXCLUSIONS = [
  {
    lead: "Измазване около прозорците и вратите",
    tail: "след монтажа (ние уплътняваме фугите с монтажна пяна)",
  },
  {
    lead: "Изграждане на покриви и прозорци за покриви под наклон",
    tail: "(капандури)",
  },
  {
    lead: "Изработка и монтаж на арки, дограма с отваряне „фолксваген“",
    tail: "и хармоника",
  },
  {
    lead: "Монтаж на вътрешни PVC первази",
    tail: "на вече монтирана дограма",
  },
  {
    lead: "Монтаж на козирки върху вече монтирана дограма",
    tail: "(прави се от алпинисти)",
  },
  {
    lead: "Изработка и ремонт на окачени фасади",
  },
  {
    lead: "Монтаж на щори,",
    tail: "различни от вътрешни венециански щори за PVC и алуминиева дограма",
  },
  {
    lead: "Ремонт на дограма, ролетни комарници и смяна на стъклопакети,",
    tail: "когато монтажът е извършен от друга фирма",
  },
  {
    lead: "Монтаж на комарници",
    tail: "на дървена дограма",
  },
  {
    lead: "Монтаж на дограма,",
    tail: "която не е изработена от нас",
  },
] as const;

export default function ServicesPage() {
  return (
    <>
      <InnerPageHero
        title="Услуги"
        imageSrc="/images/snimki/hero-bus.webp"
        subtitle="Предлагаме цялостно съдействие – от първоначалната консултация и огледа на място до изработката, монтажа и последващата поддръжка."
        actions={
          <Link
            href="/kontakti"
            className="inline-flex min-w-[122px] items-center justify-center rounded-full bg-brand-800 px-4.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Контакти
          </Link>
        }
      />

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Как протича процесът
          </SectionHeading>
          <p className="mt-4 max-w-3xl text-base font-normal leading-relaxed text-slate-600 sm:text-lg">
            Работим по ясен и подреден процес, за да осигурим спокойствие, точност и качество на всяка стъпка.
          </p>

          <ol className="mt-8 space-y-4 sm:mt-10">
            {PROCESS_STEPS.map((step, index) => {
              const isLast = index === PROCESS_STEPS.length - 1;
              return (
                <li key={step.title} className="group relative flex gap-5">
                  {!isLast ? (
                    <span
                      className="pointer-events-none absolute left-[1.125rem] top-9 -bottom-4 w-px bg-slate-200"
                      aria-hidden
                    />
                  ) : null}
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors duration-200 group-hover:border-brand-900 group-hover:bg-brand-900 group-hover:text-white">
                    {index + 1}
                  </span>
                  <article className="flex-1 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.03] transition-colors duration-200 group-hover:border-brand-900 sm:p-6">
                    <h3 className="text-lg font-semibold leading-snug text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm font-normal leading-relaxed text-slate-500 sm:text-base">
                      {step.description}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>

          <div className="mt-10 grid gap-6 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
            <div>
              <SectionHeading align="start" titleClassName="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Гаранция и Вашите права
              </SectionHeading>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">{WARRANTY.full}</p>
              <div className="mt-4 flex flex-col items-start gap-3">
                <Link
                  href={WARRANTY.extra.href}
                  className="text-sm font-semibold text-accent-dark underline hover:text-brand-800 sm:text-base"
                >
                  Как да получите допълнителна гаранция
                </Link>
                <Link
                  href={LEGAL_GUARANTEE.href}
                  className="text-sm font-semibold text-accent-dark underline hover:text-brand-800 sm:text-base"
                >
                  Как се подава рекламация
                </Link>
              </div>
            </div>
            <EuGuaranteeNotice />
          </div>
        </div>
      </section>

      <section className="bg-slate-100 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl border border-amber-300/50 bg-amber-50/70 p-6 shadow-sm ring-1 ring-amber-400/15 sm:p-8">
            <SectionHeading align="start" titleClassName="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Какво не извършваме в Лотос 98 ООД?
            </SectionHeading>
            <p className="mt-4 max-w-4xl text-sm font-normal leading-relaxed text-slate-600 sm:text-base">
              За да се фокусираме върху качественото изпълнение на основните си дейности, Лотос 98 ООД не предлага
              следните услуги:
            </p>

            <ul className="mt-6 divide-y divide-amber-200/70 overflow-hidden rounded-2xl border border-amber-200/70 bg-white/75">
              {EXCLUSIONS.map((item) => (
                <li key={item.lead} className="group flex gap-3 px-4 py-3 text-sm leading-relaxed text-slate-600 transition-colors duration-200 hover:bg-amber-50/45 sm:px-5 sm:py-4 sm:text-base">
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900"
                    aria-hidden
                  >
                    -
                  </span>
                  <span className="font-semibold text-slate-900">
                    {item.lead}
                    {"tail" in item && item.tail ? ` ${item.tail}` : ""}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-6 text-sm font-normal leading-relaxed text-slate-500 sm:text-base">
              Ако имате специфичен казус, свържете се с нас – ще Ви насочим към най-доброто възможно решение.
            </p>
          </div>
        </div>
      </section>

      <CtaStrip variant="services" />
    </>
  );
}
