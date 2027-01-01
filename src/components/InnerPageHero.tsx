import type { ReactNode } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/SectionHeading";

/** Shared hero for inner pages (e.g. Услуги, Цени) — one source for height, spacing, overlay, typography. */
const DEFAULT_IMAGE_SRC = "/images/snimki/hero-baza-nebe.webp";

const IMAGE_CLASS = "object-cover";

const OVERLAY_CLASS =
  "absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.3)_0%,rgba(2,6,23,0.2)_45%,rgba(2,6,23,0.4)_100%)]";

const OUTER_CONTENT_CLASS =
  "relative z-10 mx-auto flex min-h-[220px] max-w-6xl items-center justify-center px-4 py-7 text-center sm:px-6 sm:py-8 md:min-h-[250px] lg:min-h-[270px]";

const RADIAL_CLASS =
  "pointer-events-none absolute -inset-x-28 -inset-y-20 bg-[radial-gradient(closest-side,rgba(2,6,23,0.72)_0%,rgba(2,6,23,0.55)_60%,transparent_100%)] sm:-inset-x-40";

const TITLE_CLASS =
  "relative text-[1.75rem] font-bold tracking-tight text-white [text-shadow:0_2px_16px_rgb(0_0_0/_0.42)] sm:text-4xl";

const SUBTITLE_CLASS =
  "relative mx-auto mt-2.5 max-w-2xl text-balance text-base font-medium leading-relaxed text-white/95 [text-shadow:0_1px_2px_rgb(0_0_0/_0.36)]";

const ACTIONS_ROW_CLASS =
  "relative mt-5 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-2.5";

export type InnerPageHeroProps = {
  title: string;
  subtitle: string;
  imageSrc?: string;
  /** Коя част от снимката се вижда (CSS object-position). Без него е средата. */
  imagePosition?: string;
  actions?: ReactNode;
};

export function InnerPageHero({ title, subtitle, imageSrc = DEFAULT_IMAGE_SRC, imagePosition, actions }: InnerPageHeroProps) {
  return (
    <header className="relative overflow-hidden border-b border-slate-200/90">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Image src={imageSrc} alt="" fill className={IMAGE_CLASS} style={{ objectPosition: imagePosition }} sizes="100vw" priority />
        <div className={OVERLAY_CLASS} />
      </div>

      <div className={OUTER_CONTENT_CLASS}>
        <div className="relative w-full max-w-3xl">
          <div className={RADIAL_CLASS} aria-hidden />
          <SectionHeading as="h1" align="center" titleClassName={TITLE_CLASS}>
            {title}
          </SectionHeading>
          <p className={SUBTITLE_CLASS}>{subtitle}</p>
          {actions ? <div className={ACTIONS_ROW_CLASS}>{actions}</div> : null}
        </div>
      </div>
    </header>
  );
}
