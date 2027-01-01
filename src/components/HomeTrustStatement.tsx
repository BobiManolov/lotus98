import Link from "next/link";
import { WindowDrawing } from "@/components/dograma/WindowDrawing";
import { HomeCalculator } from "@/components/HomeCalculator";
import { HOME_START } from "@/content/homeCalculator";
import { RESPONSE_TIME } from "@/content/site";
import { homeQuote, homeWindow } from "@/lib/homeWindow";

const BENEFITS = [
  "Безплатна доставка в София при дограма с монтаж",
  "Безплатен оглед при дограма с монтаж",
  `Отговор до ${RESPONSE_TIME}`,
  "Гаранция от производител",
];

/** Накратко за фирмата и до него малък калкулатор, който води към големия. */
export function HomeTrustStatement() {
  const start = homeWindow(HOME_START);
  return (
    <section className="relative z-10 border-b border-slate-200/70 bg-[var(--background)] py-12 sm:py-16" aria-labelledby="home-trust-statement-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
        <div>
          <h2 id="home-trust-statement-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            С над <span className="whitespace-nowrap text-accent-dark">25-годишен опит</span>{" "}
            <span className="whitespace-nowrap">в индустрията</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg sm:leading-relaxed">
            Лотос 98 ООД е компания от 1998 г., специализирана в производството и монтажа на алуминиева и PVC дограма.
            Разполагаме със собствен цех в Горни Лозен, което ни позволява да контролираме качеството на всеки етап.
          </p>

          {/* На телефон отметките са тук, а не върху снимката, за да не ги закриват кръглите бутони. */}
          <ul className="mt-5 list-none space-y-2 p-0 text-base text-slate-700 sm:hidden" role="list">
            {BENEFITS.map((b) => (
              <li key={b} className="flex gap-2.5">
                <span className="font-bold text-accent-dark" aria-hidden>✓</span>
                {b}
              </li>
            ))}
          </ul>

          <Link href="/za-nas" className="btn btn-secondary mt-6">
            За нас
          </Link>
        </div>

        <HomeCalculator startPrice={homeQuote(start).price} startDrawing={<WindowDrawing form={start} />} />
      </div>
    </section>
  );
}
