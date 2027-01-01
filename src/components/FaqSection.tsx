"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/SectionHeading";
import { JOINTS, LEAD_TIME, PROFILES, TRANSPORT, VISIT, WARRANTY } from "@/content/site";

type FaqItem = { q: string; a: string; link?: string };
type FaqGroup = { id: string; label: string; items: FaqItem[] };

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: "produkti",
    label: "За продуктите",
    items: [
      {
        q: "Каква дограма да изберете — PVC или алуминиева?",
        a: "За жилищни имоти — апартаменти, къщи — PVC дограмата е по-добрият избор. Осигурява по-добра топло- и звукоизолация, а прозорците са по-достъпни като цена. Алуминиевата ни дограма е от студен профил, без топлоизолация. Подходяща е за врати за баня, вътрешни прегради и неотопляеми тераси — тънките профили дават по-чист и модерен вид.",
        link: "/statii/pvc-ili-aluminieva-dograma",
      },
      {
        q: "Какъв PVC профил използвате?",
        a: `${PROFILES.pvc} — български Вива пласт или немски Алупласт. Ако искате по-ниски сметки за отопление, изберете по-добър стъклопакет, например троен или с нискоемисионно (Ка) стъкло.`,
      },
      {
        q: "Каква е разликата между двоен и троен стъклопакет?",
        a: `Двойният стъклопакет е стандартът — два слоя стъкло с въздух между тях. ${PROFILES.argon} Тройният добавя още един слой и осигурява значително по-добра изолация, особено при шум и студ. Ако живеете на оживена улица или в по-студен район, тройният стъклопакет си заслужава.`,
        link: "/statii/dvoen-ili-troen-staklopaket",
      },
      {
        q: "Каква е ролята на газа аргон в стъклопакета?",
        a: `Аргонът запълва пространството между стъклата вместо обикновен въздух. Той провежда топлина по-слабо, което означава, че по-малко топлина излиза навън през зимата — и по-малко влиза през лятото. Разликата в сметките се усеща с времето. ${PROFILES.argon}`,
      },
      {
        q: "Има ли стоманена армировка в профилите и каква е нейната функция?",
        a: "Да, всички наши PVC профили имат стоманена армировка вътре. Тя държи прозореца стабилен и предотвратява деформации с времето — особено важно при по-широки крила или при температурни крайности.",
      },
      {
        q: "Каква е ролята на въздушните камери в профила?",
        a: "Камерите са затворени въздушни джобове в профила. Те задържат топлината и гасят шума. Нашите PVC профили са с 5 камери.",
      },
      {
        q: "Какви цветове дограма предлагате?",
        a: `Предлагаме шест цвята: ${PROFILES.colors}. Повечето цветове са налични като едностранни декори — различен цвят отвън и бяло отвътре.`,
      },
    ],
  },
  {
    id: "montazh",
    label: "За монтажа и процеса",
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
        link: "/statii/pochistvane-na-pvc-dograma",
      },
      {
        q: "Какъв е срокът за изработка?",
        a: LEAD_TIME.sentence,
      },
      {
        q: "Работите ли извън София?",
        a: `Да. ${TRANSPORT.outside}`,
      },
    ],
  },
  {
    id: "firma",
    label: "За фирмата",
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
        "h-5 w-5 shrink-0 text-accent-dark transition-transform duration-300 ease-in-out",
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
  // Отворените остават отворени: ако предишният се затваряше, страницата подскачаше под пръста.
  const [openItems, setOpenItems] = useState<ReadonlySet<number>>(new Set());
  const toggle = (i: number) =>
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  const baseId = useId();

  return (
    <div>
      <SectionHeading align="start" titleClassName="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
        {group.label}
      </SectionHeading>

      <div className="mt-6 space-y-3">
        {group.items.map((item, i) => {
          const isOpen = openItems.has(i);
          const buttonId = `${baseId}-q${i}`;
          const answerId = `${baseId}-a${i}`;
          return (
            <div
              key={item.q}
              className={[
                "overflow-hidden rounded-2xl border shadow-sm transition-colors duration-200",
                isOpen ? "border-accent/35 bg-[#eef8fb]" : "border-slate-200/90 bg-white hover:border-accent/35",
              ].join(" ")}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-dark"
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                >
                  <span className="text-base font-semibold leading-snug text-slate-900">{item.q}</span>
                  <ArrowIcon isOpen={isOpen} />
                </button>
              </h3>

              {/* inert: докато отговорът е скрит, линкът в него не се стига с клавиатура. */}
              <div
                id={answerId}
                role="region"
                aria-labelledby={buttonId}
                inert={!isOpen}
                className={[
                  "grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                ].join(" ")}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-5 text-base leading-relaxed text-slate-700">
                    {item.a}
                    {item.link ? (
                      <div className="mt-3 flex justify-end">
                        <Link href={item.link} className="mt-2 inline-block text-sm text-accent-dark underline">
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
