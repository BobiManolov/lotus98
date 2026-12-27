import { ViberIcon } from "@/components/ViberIcon";

const fabShadow = "shadow-[0_8px_24px_rgba(15,23,42,0.28)]";

/** Размерът е --fab в globals.css: 80 px на компютър, 56 px на телефон и таблет. Мястото за тях е запазено в HomeHero (lg:px-52) и SiteFooter (lg:pr-52). */
const fabBase =
  `site-fab fixed bottom-6 z-40 lg:z-[9999] lg:-translate-y-[var(--consent-height,0px)] flex h-(--fab) w-(--fab) items-center justify-center rounded-full lg:border-2 lg:border-white ${fabShadow} transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`;

export function FloatingPhoneButton() {
  return (
    <>
      <a
        href="viber://chat?number=%2B359894724164"
        className={`${fabBase} right-[calc(2.25rem+var(--fab))] bg-[#7360F2] hover:brightness-[0.92]`}
        aria-label="Viber: 0894 724 164"
      >
        <ViberIcon className="h-[calc(var(--fab)*3/7)] w-[calc(var(--fab)*3/7)] shrink-0 text-white" />
      </a>
      <a
        href="tel:+359894724164"
        className={`${fabBase} right-6 bg-brand-800 hover:bg-brand-900`}
        aria-label="Обаждане: 0894 724 164"
      >
        <svg
          className="h-[calc(var(--fab)*3/7)] w-[calc(var(--fab)*3/7)] shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
          width={24}
          height={24}
          aria-hidden
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.38 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </a>
    </>
  );
}
