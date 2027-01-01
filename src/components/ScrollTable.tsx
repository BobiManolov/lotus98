"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Рамка за таблица, която може да не се събере на телефон: първата колона стои на място (.scroll-table в
 * globals.css), а докато има още надясно, се вижда сянка и подсказка.
 */
export function ScrollTable({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ scrolls: false, more: false });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => {
      const hidden = element.scrollWidth - element.clientWidth;
      setState({ scrolls: hidden > 1, more: hidden - element.scrollLeft > 1 });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className={className}>
      {state.scrolls ? (
        <p className="mb-2 text-right text-xs text-slate-600" aria-hidden>
          Плъзнете таблицата настрани →
        </p>
      ) : null}
      <div className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div
          ref={ref}
          className="scroll-table overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-dark"
          {...(state.scrolls ? { role: "region", "aria-label": label, tabIndex: 0 } : {})}
        >
          {children}
        </div>
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-slate-900/20 to-transparent transition-opacity ${state.more ? "opacity-100" : "opacity-0"}`}
          aria-hidden
        />
      </div>
    </div>
  );
}
