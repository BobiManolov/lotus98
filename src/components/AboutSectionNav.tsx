"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type AboutSectionNavItem = { readonly href: string; readonly label: string };

const pillBase =
  "chip whitespace-nowrap border transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

/**
 * Колко под лентата се гледа кой раздел е на екрана: малко над средата на видимата част.
 * Не повече от 320 px, за да свети и къс раздел, когато се отвори от лентата (най-късият е 380 px).
 */
const READING_SHARE = 0.45;
const READING_MAX_PX = 320;

type Props = {
  items: readonly AboutSectionNavItem[];
  /** Бутон към друга страница, накрая на реда. С бял фон, за да не прилича на избраната част. */
  action?: { readonly href: string; readonly label: string };
};

export function AboutSectionNav({ items, action }: Props) {
  const navRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const ids = useMemo(() => items.map((i) => i.href.replace(/^#/, "")), [items]);
  const [activeId, setActiveId] = useState<string | null>(() => ids[0] ?? null);

  const updateActive = useCallback(() => {
    const nav = navRef.current;
    if (!nav || ids.length === 0) return;

    const { bottom } = nav.getBoundingClientRect();
    const line = bottom + Math.min(Math.max(window.innerHeight - bottom, 0) * READING_SHARE, READING_MAX_PX);
    let current: string | null = ids[0] ?? null;

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= line) current = id;
    }

    setActiveId(current);
  }, [ids]);

  useEffect(() => {
    // Първото изчисление е в следващия кадър, след като страницата е подредена.
    const frame = requestAnimationFrame(updateActive);
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [updateActive]);

  // Избраният бутон се вижда и когато редът не се събира на екрана.
  useEffect(() => {
    const row = rowRef.current;
    const pill = row?.querySelector<HTMLElement>("[aria-current]");
    if (!row || !pill) return;
    row.scrollTo({ left: pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      className="sticky top-[var(--site-header-h)] z-20 border-b border-slate-200/75 bg-[var(--background)]/88 backdrop-blur-md"
      aria-label="Секции на страницата"
    >
      {/* Един ред, който се плъзга настрани. Височината му е --section-nav-h в globals.css – по нея спират разделите. */}
      <div className="mx-auto max-w-6xl">
        <ul
          ref={rowRef}
          className="relative flex h-(--section-nav-h) items-center gap-2 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] sm:gap-2.5 sm:px-6 [&>li]:shrink-0 [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto"
        >
          {items.map((item) => {
            const id = item.href.replace(/^#/, "");
            const active = activeId === id;

            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={active ? "location" : undefined}
                  className={[
                    pillBase,
                    active
                      ? "border-brand-800 bg-brand-800 text-white shadow-[0_2px_8px_-2px_rgba(30,85,102,0.4)] hover:bg-brand-700"
                      : "border-slate-200/65 bg-white/90 text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.06)] motion-safe:hover:scale-[1.03] motion-reduce:hover:scale-100 hover:border-slate-200/45 hover:bg-slate-100 hover:text-accent-dark motion-safe:active:scale-[0.99]",
                  ].join(" ")}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
          {action ? (
            <li>
              <Link
                href={action.href}
                className={`${pillBase} border-brand-800 bg-white text-brand-800 hover:bg-slate-100`}
              >
                {action.label}
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </nav>
  );
}
