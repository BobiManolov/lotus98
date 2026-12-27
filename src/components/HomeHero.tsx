import Image from "next/image";
import Link from "next/link";
import { HERO, RESPONSE_TIME } from "@/content/site";

export function HomeHero() {
  return (
    <section
      className="relative isolate flex min-h-[440px] w-full max-w-full shrink-0 flex-col overflow-hidden bg-transparent lg:h-[440px] lg:max-h-[440px]"
      aria-labelledby="hero-brand"
    >
      <div
        className="pointer-events-none absolute inset-0 z-0 min-h-full min-w-full bg-brand-900"
        aria-hidden
      >
        <Image
          src="/images/snimki/hero-baza.webp"
          alt=""
          fill
          className="object-cover object-[50%_55%]"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 min-h-full min-w-full bg-slate-950/20" />
        <div className="absolute inset-0 min-h-full min-w-full bg-[linear-gradient(180deg,rgba(2,6,23,0.18)_0%,rgba(2,6,23,0.06)_45%,rgba(2,6,23,0.5)_100%)]" />
        <div className="absolute inset-0 min-h-full min-w-full bg-[radial-gradient(90%_78%_at_50%_46%,rgba(2,6,23,0.52)_0%,rgba(2,6,23,0.4)_50%,rgba(2,6,23,0.1)_80%,transparent_100%)] sm:bg-[radial-gradient(52%_78%_at_50%_46%,rgba(2,6,23,0.62)_0%,rgba(2,6,23,0.42)_45%,rgba(2,6,23,0.12)_75%,transparent_100%)]" />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-0">
        <div className="mx-auto w-full max-w-5xl text-center">
          <h1
            id="hero-brand"
            className="text-[32px] font-bold leading-[1.12] sm:text-[40px] lg:text-[48px] lg:leading-[1.06] tracking-tight text-white [text-shadow:0_2px_18px_rgb(0_0_0/_0.45)]"
          >
            Качествена дограма директно от производител
          </h1>
          <p className="mx-auto mt-4 max-w-4xl text-[15px] font-normal leading-relaxed text-white [text-shadow:0_1px_8px_rgb(0_0_0/_0.55)] sm:text-[17px]">
            Алуминиева и PVC дограма, комарници и щори. Производство, доставка и монтаж в София.
          </p>

          <div className="mx-auto mt-8 flex max-w-[17.5rem] flex-col justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
            <Link
              href={HERO.secondaryCta.href}
              className="inline-flex min-h-11 min-w-[10.5rem] items-center justify-center rounded-md bg-brand-800 px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-brand-900"
            >
              Цени
            </Link>
            <Link
              href={HERO.primaryCta.href}
              className="inline-flex min-h-11 min-w-[10.5rem] items-center justify-center rounded-md border-2 border-white bg-transparent px-5 py-2.5 text-[15px] font-semibold text-white transition hover:border-white/85 hover:bg-white/10"
            >
              Поискайте оферта
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-10 shrink-0 border-t border-white/15 bg-slate-900/35 px-4 py-3 backdrop-blur-[2px] sm:px-6 sm:py-3.5">
        <p className="mx-auto max-w-6xl text-center text-xs font-normal leading-relaxed text-white/85 sm:text-sm">
          ✓ Безплатна доставка в София при дограма с монтаж · ✓ Безплатен оглед при поръчка на дограма · ✓ Отговор до{" "}
          {RESPONSE_TIME} · ✓ Гаранция от производител
        </p>
      </div>
    </section>
  );
}
