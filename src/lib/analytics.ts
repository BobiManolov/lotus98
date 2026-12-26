/**
 * Google Analytics 4 и Google Ads с Consent Mode v2, базов вариант: преди съгласие gtag.js изобщо
 * не се зарежда. Analytics тръгва само при избор „Статистика“, а Ads само при „Реклама“.
 */
import { SITE } from "@/content/site";
import type { ConsentCategories } from "@/lib/cookieConsent";

type GoogleConsent = Pick<ConsentCategories, "analytics" | "marketing">;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

/** Грешно или празно = не се зарежда нищо. */
const validId = (value: string | undefined, pattern: RegExp) => (value && pattern.test(value.trim()) ? value.trim() : null);

// Next.js замества тези имена при build, затова се пишат изцяло.
const GA_ID = validId(process.env.NEXT_PUBLIC_GA_ID, /^G-[A-Z0-9]+$/);
const ADS_ID = validId(process.env.NEXT_PUBLIC_ADS_ID, /^AW-\d+$/);
/** „on“ пуска Google и извън истинския адрес. Само за проба. */
const TEST_MODE = process.env.NEXT_PUBLIC_ANALYTICS_TEST === "on";

/**
 * Google се зарежда само на истинския адрес от SITE.url (със или без www).
 * Така черновата на vercel.app, пробните версии и localhost не пълнят истинския Analytics.
 */
export function isLiveHost(hostname: string): boolean {
  const live = new URL(SITE.url).hostname.replace(/^www\./, "");
  return hostname.replace(/^www\./, "") === live;
}

const flag = (granted: boolean) => (granted ? "granted" : "denied");

export function toGoogleConsent({ analytics, marketing }: GoogleConsent) {
  return {
    analytics_storage: flag(analytics),
    ad_storage: flag(marketing),
    ad_user_data: flag(marketing),
    ad_personalization: flag(marketing),
  };
}

// ── Бисквитки ────────────────────────────────────────────────────────────────

const ANALYTICS_STORAGE = /^_(ga|gid|gat)(_|$)/;
const ADS_STORAGE = /^_(gcl|gac)_/;
/** Последното посещение, при което е отчетен прегледът на „Контакти“. */
const CONTACTS_VIEW_KEY = "lotos98:contacts-view";

/** Дали записът е на Google (или наш, за Analytics) и вече няма съгласие за него. */
export function isRevokedStorage(name: string, { analytics, marketing }: GoogleConsent): boolean {
  if (ANALYTICS_STORAGE.test(name) || name === CONTACTS_VIEW_KEY) return !analytics;
  if (ADS_STORAGE.test(name)) return !marketing;
  return false;
}

/** Домейните, на които Google може да е записал бисквитката: www.lotos98.eu и lotos98.eu. */
export function cookieDomains(hostname: string): string[] {
  const parts = hostname.split(".");
  return parts.slice(0, -1).map((_, i) => parts.slice(i).join("."));
}

function deleteRevokedStorage(consent: GoogleConsent) {
  const names = document.cookie.split(";").map((pair) => pair.split("=")[0].trim());
  for (const name of names.filter((n) => isRevokedStorage(n, consent))) {
    const expired = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = expired;
    for (const domain of cookieDomains(window.location.hostname)) document.cookie = `${expired}; domain=${domain}`;
  }
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (isRevokedStorage(key, consent)) window.localStorage.removeItem(key);
    }
  } catch {
    // Блокирана памет: няма какво да се изтрие.
  }
}

// ── Зареждане ────────────────────────────────────────────────────────────────

/** С какъв избор е зареден Google на тази страница. null = не е зареден. */
let loaded: GoogleConsent | null = null;

function load(consent: GoogleConsent) {
  const ids = [consent.analytics && GA_ID, consent.marketing && ADS_ID].filter((id) => typeof id === "string");
  if (!ids.length) return;
  loaded = consent;

  const dataLayer = (window.dataLayer = window.dataLayer ?? []);
  // gtag.js разпознава командите само като обект arguments, не като масив.
  const gtag: Gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  window.gtag = gtag;

  // В Google кодовете може да са в един общ таг и тогава единият включва и другия.
  if (GA_ID && !consent.analytics) Object.assign(window, { [`ga-disable-${GA_ID}`]: true });

  gtag("consent", "default", toGoogleConsent({ analytics: false, marketing: false }));
  gtag("consent", "update", toGoogleConsent(consent));
  gtag("js", new Date());
  // Празно нарочно: иначе Google сам взима имейла и телефона, написани във формата, и ги праща кодирани.
  gtag("set", "user_data", {});
  for (const id of ids) {
    gtag("config", id, {
      allow_google_signals: consent.marketing,
      allow_ad_personalization_signals: consent.marketing,
      ...(TEST_MODE && { debug_mode: true }),
    });
  }

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`;
  document.head.append(script);
}

/** Прилага избора: зарежда разрешеното, а при отказ изтрива бисквитките и спира Google. */
export function applyConsent(consent: GoogleConsent) {
  if (loaded && loaded.analytics === consent.analytics && loaded.marketing === consent.marketing) return;
  if (loaded) window.gtag?.("consent", "update", toGoogleConsent(consent));
  deleteRevokedStorage(consent);
  // Вече зареден скрипт се спира докрай само с презареждане. След него се зарежда новият избор.
  if (loaded) window.location.reload();
  else if (TEST_MODE || isLiveHost(window.location.hostname)) load(consent);
}

// ── Събития ──────────────────────────────────────────────────────────────────

/** Google Ads внася тези събития от Analytics по име. Не ги преименувайте. */
export type AnalyticsEvent = "click_to_call" | "click_to_viber" | "contacts_view_desktop" | "contact_form_submit";

/**
 * Праща събитието само към Analytics. Ads го взема оттам, затова ако го пращахме и направо към Ads,
 * едно обаждане би могло да се преброи два пъти. Тук не се подават данни за посетителя.
 */
export function trackEvent(name: AnalyticsEvent, params: Record<string, string> = {}) {
  if (!loaded?.analytics) return;
  window.gtag?.("event", name, { page_path: window.location.pathname, ...params, send_to: GA_ID });
}

/** Нашият номер от tel: или viber: линк, само с цифри и „+“. */
export const numberFromHref = (href: string) => decodeURIComponent(href).replace(/[^\d+]/g, "");

/** Изпълнява `callback` най-много веднъж на посещение, както го брои самият Analytics. */
export function oncePerVisit(callback: () => void) {
  if (!loaded?.analytics) return;
  window.gtag?.("get", GA_ID, "session_id", (id: unknown) => {
    const visit = String(id);
    try {
      if (window.localStorage.getItem(CONTACTS_VIEW_KEY) === visit) return;
      window.localStorage.setItem(CONTACTS_VIEW_KEY, visit);
    } catch {
      // Без памет не можем да проверим за друг раздел.
    }
    callback();
  });
}
