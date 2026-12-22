import Image from "next/image";
import Link from "next/link";
import { HOME_SERVICES_PROCESS_STEPS } from "@/content/homeServicesProcess";
import { CONTACTS } from "@/content/site";
import { SectionHeadingAccentRule } from "@/components/SectionHeading";

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );
}

export function HomeServicesProcess() {
  const steps = HOME_SERVICES_PROCESS_STEPS;

  const STEPS = [
    { n: 1, label: "Консултация", img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80", left: "9%", top: "18%" },
    { n: 2, label: "Оглед на място", img: "https://images.unsplash.com/photo-1667923006173-9e0d2251f608?w=800&q=80", left: "37%", top: "18%" },
    { n: 3, label: "Финална оферта", img: "https://images.unsplash.com/photo-1608303588026-884930af2559?w=800&q=80", left: "65%", top: "18%" },
    { n: 4, label: "Сключване на договор", img: "https://images.unsplash.com/photo-1627518788331-b3b7fdaa382f?w=800&q=80", left: "90%", top: "50%" },
    { n: 5, label: "Изработка", img: "https://images.unsplash.com/photo-1598302936625-6075fbd98dd7?w=800&q=80", left: "65%", top: "82%" },
    { n: 6, label: "Доставка и монтаж", img: "https://images.unsplash.com/photo-1662394027253-dc37506c2587?w=800&q=80", left: "37%", top: "82%" },
    { n: 7, label: "Гаранционна поддръжка", img: "https://images.unsplash.com/photo-1681505531034-8d67054e07f6?w=800&q=80", left: "9%", top: "82%" },
  ];

  return (
    <section className="relative overflow-x-hidden bg-gradient-to-b from-slate-100/90 via-white to-[var(--background)] py-8 sm:py-10">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"
        aria-hidden
      />

      <div className="mx-auto max-w-7xl min-w-0 px-4 sm:px-6 lg:px-8">
        <ol className="sr-only">
          {steps.map((title, i) => (
            <li key={title}>
              {i + 1}. {title}
            </li>
          ))}
        </ol>

        <header className="mx-auto max-w-3xl text-center">
          <div className="mx-auto w-fit max-w-full text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.1rem] lg:leading-tight">
              От запитването до монтажа
            </h2>
            <SectionHeadingAccentRule align="center" />
          </div>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-[1.05rem]">
            Ясен процес, прозрачна комуникация и професионално изпълнение от първия разговор до гаранционната поддръжка.
          </p>
        </header>

        <div className="mt-6 flex flex-col gap-10 sm:mt-8 lg:flex-row lg:items-start lg:gap-12">
          {/* LEFT COLUMN — process timeline graphic */}
          <div className="lg:w-[73%]">
          {/* MOBILE: simple vertical stack */}
          <div className="md:hidden flex flex-col items-center gap-8">
            {STEPS.map((s) => (
              <div key={s.n} className="flex flex-col items-center">
                <div className="relative h-28 w-28 overflow-hidden rounded-full border border-gray-200 shadow-sm">
                  <Image src={s.img} alt={s.label} fill className="object-cover" sizes="112px" />
                  <span className="absolute left-[14%] top-[14%] flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-900 text-xs font-medium text-white">{s.n}</span>
                </div>
                <span className="mt-2 text-center text-sm text-gray-700">{s.label}</span>
              </div>
            ))}
          </div>

          {/* DESKTOP: S-shaped timeline with SVG arrows */}
          <div className="relative mx-auto hidden h-[480px] max-w-[920px] md:block">
            <svg
              viewBox="0 0 920 480"
              preserveAspectRatio="xMidYMid meet"
              overflow="visible"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <marker id="lt-arrow" markerWidth="10" markerHeight="8" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L7,3 L0,6" fill="none" stroke="#9ca3af" strokeWidth="1.3" />
                </marker>
              </defs>
              <g stroke="#9ca3af" strokeWidth="2" strokeDasharray="6 7" fill="none" markerEnd="url(#lt-arrow)">
                {/* 1→2 */}
                <line x1="160" y1="86" x2="263" y2="86" />
                {/* 2→3 */}
                <line x1="417" y1="86" x2="521" y2="86" />
                {/* 3→4 */}
                <line x1="663" y1="130" x2="757" y2="192" />
                {/* 4→5 */}
                <line x1="763" y1="288" x2="663" y2="350" />
                {/* 5→6 */}
                <line x1="521" y1="394" x2="417" y2="394" />
                {/* 6→7 */}
                <line x1="263" y1="394" x2="160" y2="394" />
              </g>
            </svg>

            {STEPS.map((s) => (
              <div
                key={s.n}
                className="absolute aspect-square w-[14%] -translate-x-1/2 -translate-y-1/2"
                style={{ left: s.left, top: s.top }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full border border-gray-200 shadow-sm">
                  <Image src={s.img} alt={s.label} fill className="object-cover" sizes="160px" />
                </div>
                <span className="absolute left-[14%] top-[14%] flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-900 text-xs font-medium text-white">{s.n}</span>
                <span className="absolute left-1/2 top-full mt-3 w-32 -translate-x-1/2 text-center text-sm leading-tight text-gray-700">{s.label}</span>
              </div>
            ))}
          </div>
          </div>

          {/* RIGHT COLUMN — contact + services cards */}
          <div className="flex flex-col gap-4 lg:w-[27%]">
            {/* Card 1 — Интересувате се? */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-5">
              <h3 className="text-xl font-bold tracking-tight text-brand-900">Интересувате се?</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Свържете се с нас за консултация. Огледът на място е безплатен при поръчка на дограма.
              </p>
              <Link
                href="/kontakti"
                className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 hover:shadow-md"
              >
                Запитване за оферта
              </Link>
              <a
                href={`tel:+359${CONTACTS.officeLozenets.phones[0].replace(/\D/g, "").replace(/^0/, "")}`}
                className="mt-3 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-accent bg-white px-6 py-3 text-sm font-semibold text-accent-dark transition hover:bg-accent-dark hover:text-white"
              >
                <PhoneIcon className="h-5 w-5 shrink-0" />
                {CONTACTS.officeLozenets.phones[0]}
              </a>
            </div>

            {/* Card 2 — Разгледайте услугите ни */}
            <div className="rounded-3xl border-l-4 border-accent bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-5">
              <h3 className="text-base font-bold tracking-tight text-brand-900">Разгледайте услугите ни</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Поемаме целия процес — от консултацията до монтажа и гаранцията.
              </p>
              <Link
                href="/uslugi"
                className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-accent-dark px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
              >
                Подробности за услугите →
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
