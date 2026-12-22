/** Правни страници — маршрути и съдържание за таблицата с бисквитки. */

export const LEGAL_ROUTES = {
  privacy: "/politika-za-poveritelnost",
  terms: "/usloviya-za-polzvane",
  cookies: "/politika-za-biskvitki",
} as const;

export const LEGAL_LABELS = {
  privacy: "Политика за поверителност",
  terms: "Условия за ползване",
  cookies: "Политика за бисквитки",
  settings: "Настройки на бисквитките",
} as const;

export type CookieRow = {
  name: string;
  provider: string;
  purpose: string;
  category: "Необходими" | "Аналитични" | "Маркетингови";
  duration: string;
};

/**
 * Реално използвани бисквитки и подобни технологии.
 * Съставено след преглед на кода — вижте бележката в страницата.
 */
export const COOKIE_ROWS: CookieRow[] = [
  {
    name: "lotos98:cookie-consent",
    provider: "lotos98.eu (първа страна)",
    purpose:
      "Запазва Вашия избор за бисквитки, за да не Ви питаме при всяко посещение. Технически това е запис в localStorage, а не бисквитка.",
    category: "Необходими",
    duration: "12 месеца",
  },
  {
    name: "NID, CONSENT, SOCS и др.",
    provider: "Google Maps (Google Ireland Ltd.)",
    purpose:
      "Зареждат се само ако приемете, при показване на вградената карта в страница „Контакти“. Използват се от Google за настройки, сигурност и предотвратяване на злоупотреби.",
    category: "Маркетингови",
    duration: "от сесия до 24 месеца (определя се от Google)",
  },
];
