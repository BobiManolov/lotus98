"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSENT_ALL,
  CONSENT_NECESSARY_ONLY,
  CONSENT_REOPEN_EVENT,
  writeConsent,
  type ConsentCategories,
} from "@/lib/cookieConsent";
import { useConsent } from "@/components/useConsent";
import { LEGAL_ROUTES } from "@/content/legal";

export function CookieConsent() {
  const { hasDecision, hydrated } = useConsent();
  // Отваряне „по желание“ чрез линка във футъра.
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    // setState в callback на събитие — не при самото изпълнение на ефекта.
    function onReopen() {
      setForceOpen(true);
    }
    window.addEventListener(CONSENT_REOPEN_EVENT, onReopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, onReopen);
  }, []);

  function decide(categories: ConsentCategories) {
    writeConsent(categories);
    setForceOpen(false);
  }

  // Показваме при първо посещение (няма избор) или при изрично отваряне.
  // Нищо на сървъра — иначе би имало несъответствие при хидратация.
  const open = hydrated && (forceOpen || !hasDecision);
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.25)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-5">
        <div className="min-w-0">
          <h2 id="cookie-consent-title" className="text-base font-bold tracking-tight text-brand-900">
            Използваме бисквитки
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Използваме само необходими бисквитки за работата на сайта. С Ваше съгласие зареждаме и
            вградени карти на Google.{" "}
            <Link href={LEGAL_ROUTES.cookies} className="text-accent-dark underline hover:text-brand-800">
              Политика за бисквитки
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:gap-3">
          <button
            type="button"
            onClick={() => decide(CONSENT_NECESSARY_ONLY)}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-brand-800 hover:text-brand-800"
          >
            Само необходими
          </button>
          <button
            type="button"
            onClick={() => decide(CONSENT_ALL)}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 hover:shadow-md"
          >
            Приемам всички
          </button>
        </div>
      </div>
    </div>
  );
}
