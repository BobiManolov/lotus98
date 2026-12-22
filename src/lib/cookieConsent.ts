/**
 * Състояние на съгласието за бисквитки.
 * Съхранява се в localStorage и важи 12 месеца.
 */

export const CONSENT_STORAGE_KEY = "lotos98:cookie-consent";
export const CONSENT_VERSION = 1;
/** 12 месеца. */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** Събитие, чрез което банерът и потребителите на съгласието си говорят. */
export const CONSENT_CHANGED_EVENT = "lotos98:consent-changed";
/** Събитие за повторно отваряне на банера (линк „Настройки на бисквитките“). */
export const CONSENT_REOPEN_EVENT = "lotos98:consent-reopen";

export type ConsentCategories = {
  /** Винаги true — сайтът не работи без тях. */
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

export type StoredConsent = ConsentCategories & {
  version: number;
  /** Кога е дадено съгласието (ms). */
  timestamp: number;
};

export const CONSENT_ALL: ConsentCategories = {
  necessary: true,
  analytics: true,
  marketing: true,
};

export const CONSENT_NECESSARY_ONLY: ConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
};

/** Прочита запазеното съгласие. Връща null, ако липсва, изтекло е или е невалидно. */
export function readConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== CONSENT_VERSION) return null;
    if (typeof parsed.timestamp !== "number") return null;
    if (Date.now() - parsed.timestamp > CONSENT_MAX_AGE_MS) return null;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      version: CONSENT_VERSION,
      timestamp: parsed.timestamp,
    };
  } catch {
    // Например при блокиран localStorage (частен режим).
    return null;
  }
}

/** Записва избора и уведомява всички слушатели в страницата. */
export function writeConsent(categories: ConsentCategories): void {
  if (typeof window === "undefined") return;
  const value: StoredConsent = {
    ...categories,
    version: CONSENT_VERSION,
    timestamp: Date.now(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ако не можем да запишем, съгласието важи само за текущата сесия.
  }
  window.dispatchEvent(new CustomEvent<StoredConsent>(CONSENT_CHANGED_EVENT, { detail: value }));
}

/** Отваря отново банера (използва се от линка във футъра). */
export function reopenConsentBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT));
}

/* ------------------------------------------------------------------ *
 * Адаптер за useSyncExternalStore.
 * Снимката е низ (примитив), за да е референтно стабилна.
 * ------------------------------------------------------------------ */

export function subscribeToConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function getConsentSnapshot(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** На сървъра нямаме достъп до избора. */
export function getConsentServerSnapshot(): string | null {
  return null;
}

/** Превръща суровия низ във валидно съгласие (или null). */
export function parseConsent(raw: string | null): StoredConsent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== CONSENT_VERSION) return null;
    if (typeof parsed.timestamp !== "number") return null;
    if (Date.now() - parsed.timestamp > CONSENT_MAX_AGE_MS) return null;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      version: CONSENT_VERSION,
      timestamp: parsed.timestamp,
    };
  } catch {
    return null;
  }
}
