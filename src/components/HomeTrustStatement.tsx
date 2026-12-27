import Link from "next/link";
import { PVC_CALCULATOR_PATH, RESPONSE_TIME } from "@/content/site";

const BENEFITS = [
  "Безплатна доставка в София при дограма с монтаж",
  "Безплатен оглед при поръчка на дограма",
  `Отговор до ${RESPONSE_TIME}`,
  "Гаранция от производител",
];

export function HomeTrustStatement() {
  return (
    <section
      className="relative z-10 border-y border-slate-200/70 bg-gradient-to-b from-brand-800/[0.06] via-slate-50/95 to-[var(--background)] py-10 sm:py-12"
      aria-labelledby="home-trust-statement-heading"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent"
        aria-hidden
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p
          id="home-trust-statement-heading"
          className="text-center text-[1.125rem] font-bold leading-snug tracking-tight text-slate-900 sm:text-xl md:text-2xl md:leading-tight lg:text-[1.65rem]"
        >
          С над{" "}
          <span className="font-extrabold text-accent-dark">25-годишен опит</span> в индустрията
        </p>

        <div className="mx-auto mt-6 max-w-xl text-center sm:mt-7 md:max-w-2xl">
          <p className="text-base leading-[1.65] text-slate-800 sm:text-lg sm:leading-[1.7]">
            Лотос 98 ООД е компания от 1998 г., специализирана в производството и монтажа на алуминиева и PVC дограма.
            Разполагаме със собствен цех в Горни Лозен, което ни позволява да контролираме качеството на всеки етап.
          </p>
        </div>


        {/* На телефон отметките са тук, а не върху снимката, за да не ги закриват кръглите бутони. */}
        <ul className="mx-auto mt-6 max-w-sm list-none space-y-2 p-0 text-[16px] text-slate-700 sm:hidden" role="list">
          {BENEFITS.map((b) => (
            <li key={b} className="flex gap-2.5">
              <span className="font-bold text-accent-dark" aria-hidden>✓</span>
              {b}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm lg:flex-row lg:justify-between lg:text-left">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Сметнете цената сами</h2>
            <p className="mt-1 text-base text-slate-600">Въведете размерите и вижте ориентировъчна цена.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:shrink-0 sm:flex-row">
            <Link
              href={PVC_CALCULATOR_PATH}
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-brand-800 px-6 py-2.5 text-[16px] font-semibold text-white transition hover:bg-brand-900"
            >
              За дограма
            </Link>
            <Link
              href="/prices/komarnici#kalkulator"
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border border-slate-300 bg-white px-6 py-2.5 text-[16px] font-semibold text-slate-800 transition hover:border-brand-800 hover:text-brand-800"
            >
              За комарници
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
