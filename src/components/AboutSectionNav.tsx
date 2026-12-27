"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type AboutSectionNavItem = { readonly href: string; readonly label: string };

const pillBase =
  "inline-flex rounded-full border font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

type Props = {
  items: readonly AboutSectionNavItem[];
  /** Бутон към друга страница, накрая на реда. С бял фон, за да не прилича на избраната част. */
  action?: { readonly href: string; readonly label: string };
};

export function AboutSectionNav({ items, action }: Props) {
  const navRef = useRef<HTMLElement>(null);
  const ids = useMemo(() => items.map((i) => i.href.replace(/^#/, "")), [items]);
  const [activeId, setActiveId] = useState<string | null>(() => ids[0] ?? null);

  const updateActive = useCallback(() => {
    const nav = navRef.current;
    if (!nav || ids.length === 0) return;

    const line = window.scrollY + nav.getBoundingClientRect().bottom;
    let current: string | null = ids[0] ?? null;

    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const sectionTop = el.getBoundingClientRect().top + window.scrollY;
      if (sectionTop <= line + 16) current = id;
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

  return (
    <nav
      ref={navRef}
      className="sticky top-[var(--site-header-h)] z-20 border-b border-slate-200/75 bg-[var(--background)]/88 backdrop-blur-md"
      aria-label="Секции на страницата"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 sm:py-3.5">
        <ul className="flex flex-wrap justify-center gap-2.5 max-[389px]:gap-2 sm:gap-3">
          {items.map((item) => {
            const id = item.href.replace(/^#/, "");
            const active = activeId === id;

            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={[
                    pillBase,
                    "px-4 py-2 text-xs max-[389px]:px-3 sm:px-5 sm:py-2.5 sm:text-sm",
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
                className={`${pillBase} border-brand-800 bg-white px-4 py-2 text-xs max-[389px]:px-3 text-brand-800 hover:bg-slate-100 sm:px-5 sm:py-2.5 sm:text-sm`}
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
