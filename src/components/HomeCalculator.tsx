"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useHideContactButtons } from "@/components/useHideContactButtons";
import { HOME_START } from "@/content/homeCalculator";
import { PVC_CALCULATOR_PATH } from "@/content/site";

type Live = typeof import("@/components/HomeCalculatorLive");

const FIELDS = [
  ["width", "Ширина"],
  ["height", "Височина"],
] as const;

/** Първата рисунка и цена идват готови от сървъра. Смятането се зарежда, когато картата се покаже на екрана. */
export function HomeCalculator({ startPrice, startDrawing }: { startPrice: number | null; startDrawing: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<Live | null>(null);
  const [size, setSize] = useState(HOME_START);
  const [touched, setTouched] = useState(false);

  useHideContactButtons(ref);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("@/components/HomeCalculatorLive").then(setLive, () => {});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const form = live?.homeWindow(size);
  const { price, message } = live && form ? live.homeQuote(form) : { price: touched ? null : startPrice, message: "" };

  return (
    <div ref={ref} data-calculator className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Колко ще струва Вашият прозорец?</h2>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_9rem] items-center gap-5 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <div className="-ml-3">{live && form ? <live.WindowDrawing form={form} /> : startDrawing}</div>
        <div className="space-y-4">
          {FIELDS.map(([side, label]) => (
            <div key={side}>
              <label htmlFor={`home-${side}`} className="text-base font-semibold text-slate-800">
                {label}
              </label>
              <div className="mt-1.5 flex items-center gap-2 text-base text-slate-700">
                <input
                  id={`home-${side}`}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={5}
                  value={size[side]}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    setTouched(true);
                    setSize({ ...size, [side]: e.target.value });
                  }}
                  aria-describedby="home-calculator-message"
                  className="h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-lg font-semibold tabular-nums text-slate-900 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
                <span className="shrink-0 whitespace-nowrap">мм</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
        <p className="text-4xl font-bold tabular-nums tracking-tight text-accent-dark" aria-live="polite">
          {price === null ? "–" : `${price} €`}
        </p>
        <Link
          href={`${PVC_CALCULATOR_PATH}#kalkulator`}
          onClick={() => {
            if (live && form && price !== null) live.openInCalculator(form, touched);
          }}
          className="btn btn-primary w-full sm:w-auto"
        >
          Към калкулатора
        </Link>
      </div>
      <p id="home-calculator-message" role="status" className="text-base font-semibold text-amber-800 not-empty:mt-3">
        {message}
      </p>
      <p className="mt-3 text-xs text-slate-500">
        Бял PVC прозорец с двоен стъклопакет. Ориентировъчна цена с ДДС и монтаж, при 100% аванс.
      </p>
      <Link
        href="/prices/komarnici#kalkulator"
        className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-accent-dark underline underline-offset-4"
      >
        Калкулатор за комарници
      </Link>
    </div>
  );
}
