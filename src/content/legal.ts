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

/** Раздел „Гаранция и рекламации“ в условията – към него сочат футърът и „Услуги“. */
export const LEGAL_GUARANTEE = {
  id: "garantsiya-i-reklamatsii",
  href: `${LEGAL_ROUTES.terms}#garantsiya-i-reklamatsii`,
  label: "Законова гаранция",
} as const;

/** Дата „Последна промяна“ – сменя се при всяка промяна в текста на съответната страница. */
export const LEGAL_UPDATED = {
  privacy: "22.12.2026 г.",
  terms: "22.12.2026 г.",
  cookies: "22.12.2026 г.",
} as const;

/**
 * Официалното хармонизирано съобщение на ЕС (Регламент за изпълнение (ЕС) 2025/1960, приложение I),
 * цветен вариант на български от сайта на Европейската комисия.
 * Файлът НЕ се редактира: регламентът забранява промяна на който и да е елемент,
 * а в сайт съобщението трябва да е цветно.
 */
export const EU_GUARANTEE_NOTICE = {
  src: "/legal/zakonova-garantsiya-es-bg.svg",
  width: 595,
  height: 842,
  alt: "Официално съобщение на ЕС „Законова гаранция“: минимална двугодишна защита на законовата гаранция за стоки, продавани в Европейския съюз. При несъответствие продавачите са длъжни да предложат безплатен ремонт или безплатна замяна, а в някои случаи – намаление на цената или пълно възстановяване на платената сума.",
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
