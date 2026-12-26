"use client";

import { reopenConsentBanner } from "@/lib/cookieConsent";
import { LEGAL_LABELS } from "@/content/legal";

/** Бутон в страница „Политика за бисквитки“. */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => reopenConsentBanner()}
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 hover:shadow-md"
    >
      {LEGAL_LABELS.settings}
    </button>
  );
}

/** Дискретен вариант за футъра. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => reopenConsentBanner()} className={className}>
      {LEGAL_LABELS.settings}
    </button>
  );
}
