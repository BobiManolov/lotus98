"use client";

import { reopenConsentBanner } from "@/lib/cookieConsent";
import { LEGAL_LABELS } from "@/content/legal";

/** Бутон в страница „Политика за бисквитки“. */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => reopenConsentBanner()}
      className="btn btn-primary"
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
