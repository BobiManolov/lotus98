"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/SectionHeading";
import { JOINTS, LEAD_TIME, TRANSPORT, VISIT, WARRANTY } from "@/content/site";

type FaqItem = { q: string; a: string; link?: string };
type FaqGroup = { id: string; label: string; items: FaqItem[] };

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: "produkti",
    label: "ЗА ПРОДУКТИТЕ",
    items: [
      {
        q: "Каква дограма да изберете — PVC или алуминиева?",
        a: "За жилищни имоти — апартаменти, къщи — PVC дограмата е по-добрият избор. Осигурява по-добра топло- и звукоизолация и е по-достъпна като цена. Алуминиевата дограма е подходяща за по-големи отвори, търговски обекти и случаи, при които естетиката е приоритет — тънките профили дават по-чист и модерен вид.",
        link: "/statii/pvc-ili-aluminieva-dograma",
      },
      {
        q: "Какъв профил да изберем — 5- или 6-камерен?",
        a: "Зависи от това колко е изложена фасадата. За апартаменти на по-ниски етажи или вътрешни дворове 5-камерният профил върши работа. За горни етажи, северни фасади или ако искате по-ниски сметки за отопление — 6-камерният е по-добрата инвестиция.",
      },
      {
        q: "Каква е разликата между двоен и троен стъклопакет?",
        a: "Двойният стъклопакет е стандартът — два слоя стъкло с газ между тях. Тройният добавя още един слой и осигурява значително по-добра изолация, особено при шум и студ. Ако живеете на оживена улица или в по-студен район, тройният стъклопакет си заслужава.",
        link: "/statii/dvoen-ili-troen-staklopaket",
      },
      {
        q: "Каква е ролята на газа аргон в стъклопакета?",
        a: "Аргонът запълва пространството между стъклата вместо обикновен въздух. Той провежда топлина по-слабо, което означава, че по-малко топлина излиза навън през зимата — и по-малко влиза през лятото. Разликата в сметките се усеща с времето.",
      },
      {
        q: "Има ли стоманена армировка в профилите и каква е нейната функция?",
        a: "Да, всички наши профили имат стоманена армировка вътре. Тя държи прозореца стабилен и предотвратява деформации с времето — особено важно при по-широки крила или при температурни крайности.",
      },
      {
        q: "Каква е ролята на въздушните камери в профила?",
        a: "Камерите са затворени въздушни джобове в профила. Колкото повече са, толкова по-добре профилът задържа топлината и гаси шума. Затова 6-камерният профил изолира по-добре от 5-камерния.",
      },
      {
        q: "Какви цветове дограма предлагате?",
        a: "Стандартното бяло, разбира се, но предлагаме и широка гама от декори — с дървесен ефект (орех, златен дъб, тъмен венге), антрацит, кафяво. Повечето цветове са налични като едностранни декори — различен цвят отвън и бяло отвътре.",
      },
    ],
  },
  {
    id: "montazh",
    label: "ЗА МОНТАЖА И ПРОЦЕСА",
    items: [
      {
        q: "Как да направя поръчка и какъв е срокът на изпълнение?",
        a: `Свържете се с нас за начална оферта, след което идваме на място за оглед и точни размери. ${VISIT.free} След като се уточнят всички детайли и се подпише договор, започваме изработката. ${LEAD_TIME.sentence}`,
      },
      {
        q: "Монтирате ли дограмата сами или само я доставяте?",
        a: "Правим всичко — доставка и монтаж от наш екип. Не работим с външни монтажници, защото качеството на монтажа е също толкова важно, колкото качеството на самата дограма.",
      },
      {
        q: "Защо е важно измазването след поставяне на дограмата?",
        a: `Измазването предпазва фугите, за да не влизат студ и влага. ${JOINTS.sealing} ${JOINTS.plastering} Препоръчваме да не пропускате тази стъпка.`,
      },
      {
        q: "Предлагате ли довършителни работи след монтажа?",
        a: `${JOINTS.sealing} ${JOINTS.plastering} Предвидете го предварително.`,
      },
      {
        q: "Ще има ли конденз след подмяната?",
        a: "Ако сте подменяли стара, пропускаща дограма — може за известно време да се появи конденз по стените около прозорците. Причината е, че новата дограма спира студения въздух и влагата в стаята вече не излиза навън. Решението е редовно проветряване, докато помещението се адаптира.",
        link: "/statii/dvoen-ili-troen-staklopaket",
      },
      {
        q: "Какъв е срокът за изработка?",
        a: LEAD_TIME.sentence,
      },
      {
        q: "Работите ли извън София?",
        a: `Да, работим в радиус до 70 км от София. ${TRANSPORT.outside}`,
      },
    ],
  },
  {
    id: "firma",
    label: "ЗА ФИРМАТА",
    items: [
      {
        q: "Защо да изберем Лотос 98?",
        a: "Работим от 1998 година — не сме нова фирма, която утре може да я няма. Правим огледи, консултираме честно и монтираме сами. Ако нещо се случи след монтажа, ние сме тук.",
      },
      {
        q: "Каква гаранция давате?",
        a: WARRANTY.full,
      },
      {
        q: "Правите ли огледи и измервания на място?",
        a: `Да, при поръчка с монтаж измерваме на място, за да няма грешки в размерите. ${VISIT.free} ${VISIT.fee}`,
      },
      {
        q: "Колко струва огледът?",
        a: `${VISIT.free} ${VISIT.fee}`,
      },
    ],
  },
];

function ArrowIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      className={[
        "h-5 w-5 shrink-0 text-white transition-transform duration-300 ease-in-out",
        isOpen ? "rotate-0" : "-rotate-90",
      ].join(" ")}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path
        d="M2.5 4.5L6 8l3.5-3.5"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AccordionGroup({ group }: { group: FaqGroup }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
      <SectionHeading
        align="start"
        titleClassName="text-xl font-bold uppercase tracking-[0.07em] text-slate-900 sm:text-2xl"
      >
        {group.label}
      </SectionHeading>

      <div className="mt-6 space-y-1.5">
        {group.items.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i} className="overflow-hidden rounded-lg">
              <button
                type="button"
                className={[
                  "flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200",
                  isOpen
                    ? "bg-brand-900"
                    : "bg-[#3a3a3a] hover:bg-[#2e2e2e]",
                ].join(" ")}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                <span className="text-sm font-bold uppercase tracking-wide text-white sm:text-[15px]">
                  {item.q}
                </span>
                <ArrowIcon isOpen={isOpen} />
              </button>

              <div
                className={[
                  "grid transition-[grid-template-rows] duration-300 ease-in-out",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                ].join(" ")}
              >
                <div className="overflow-hidden">
                  <div className="border border-t-0 border-slate-200 bg-white px-5 py-5 text-[15px] leading-relaxed text-slate-700">
                    {item.a}
                    {item.link ? (
                      <div className="flex justify-end mt-3">
                        <Link href={item.link} className="text-brand-600 underline mt-2 inline-block text-sm">
                          Прочетете повече →
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FaqSection() {
  return (
    <section className="bg-[var(--background)] py-14 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="space-y-14 sm:space-y-16">
          {FAQ_GROUPS.map((group) => (
            <AccordionGroup key={group.id} group={group} />
          ))}
        </div>
      </div>
    </section>
  );
}
