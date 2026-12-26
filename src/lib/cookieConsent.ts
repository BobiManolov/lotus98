/**
 * Състояние на съгласието за бисквитки.
 * Съхранява се в localStorage и важи 12 месеца.
 */

export const CONSENT_STORAGE_KEY = "lotos98:cookie-consent";
/**
 * Вдига се, когато се добави нова цел. Тогава всички посетители биват попитани отново.
 * 2: добавени са Google Analytics и Google Ads, а картите са отделен избор.
 */
export const CONSENT_VERSION = 2;
/** 12 месеца. */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** Събитие, чрез което банерът и потребителите на съгласието си говорят. */
export const CONSENT_CHANGED_EVENT = "lotos98:consent-changed";
/** Събитие за повторно отваряне на банера (линк „Настройки на бисквитките“). */
export const CONSENT_REOPEN_EVENT = "lotos98:consent-reopen";

/** Изборите, които посетителят може да включва и изключва. */
export type OptionalCategory = "analytics" | "marketing" | "maps";

export type ConsentCategories = {
  /** Винаги true — сайтът не работи без тях. */
  necessary: true;
  /** Google Analytics. */
  analytics: boolean;
  /** Google Ads. */
  marketing: boolean;
  /** Вградените карти на Google. */
  maps: boolean;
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
  maps: true,
};

export const CONSENT_NECESSARY_ONLY: ConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
  maps: false,
};

/** Изборът, когато браузърът не позволява запис. Важи до затварянето на страницата. */
let unsavedConsent: string | null = null;

/** Записва избора и уведомява всички слушатели в страницата. */
export function writeConsent(categories: ConsentCategories): void {
  if (typeof window === "undefined") return;
  const value: StoredConsent = {
    ...categories,
    version: CONSENT_VERSION,
    timestamp: Date.now(),
  };
  const raw = JSON.stringify(value);
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, raw);
    unsavedConsent = null;
  } catch {
    unsavedConsent = raw;
  }
  window.dispatchEvent(new CustomEvent<StoredConsent>(CONSENT_CHANGED_EVENT, { detail: value }));
}

/**
 * Отваря настройките отново. `preselect` отбелязва избора, за който посетителят току-що е натиснал
 * бутон (например „Разреши картата“). Записва се чак когато потвърди.
 */
export function reopenConsentBanner(preselect?: OptionalCategory): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<OptionalCategory | undefined>(CONSENT_REOPEN_EVENT, { detail: preselect }));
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
  if (unsavedConsent) return unsavedConsent;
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
      maps: Boolean(parsed.maps),
      version: CONSENT_VERSION,
      timestamp: parsed.timestamp,
    };
  } catch {
    return null;
  }
}
