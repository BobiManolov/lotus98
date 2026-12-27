/**
 * Страница „Проекти“: снимки и видеа. Само снимки на фирмата, без имена и адреса на клиенти.
 * Файловете са в public/images/snimki.
 */

export const PROJECT_CATEGORIES = ["PVC дограма", "Плъзгащи системи", "Алуминиеви врати", "Комарници"] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type ProjectPhoto = {
  file: string;
  category: ProjectCategory;
  /** Надписът под снимката; служи и за alt текст. */
  caption: string;
};

export const PROJECTS_HERO = {
  title: "Проекти",
  subtitle:
    "Показани са монтирани обекти и готови изделия от цеха ни: PVC дограма, плъзгащи системи, алуминиеви врати и комарници.",
} as const;

export const PROJECT_PHOTOS: readonly ProjectPhoto[] = [
  { file: "pvc-vhod.webp", category: "PVC дограма", caption: "Остъклен вход с двукрила врата" },
  { file: "pvc-erker.webp", category: "PVC дограма", caption: "Еркер с нова бяла дограма" },
  { file: "pvc-sgrada.webp", category: "PVC дограма", caption: "Нова дограма на фасада" },
  { file: "pvc-montirani-2.webp", category: "PVC дограма", caption: "Прозорци с няколко крила" },
  { file: "pvc-montazh.webp", category: "PVC дограма", caption: "Ъглов прозорец по време на монтаж" },
  { file: "pvc-trapec.webp", category: "PVC дограма", caption: "Трапецовидна рамка по размер" },
  { file: "vrata-pvc-darvo.webp", category: "PVC дограма", caption: "Входна врата в цвят дърво" },
  { file: "al-plazgane-1.webp", category: "Плъзгащи системи", caption: "Плъзгащ прозорец в дървена къща" },
  { file: "al-plazgane-2.webp", category: "Плъзгащи системи", caption: "Плъзгаща врата в дървена къща" },
  { file: "al-plazgane-3.webp", category: "Плъзгащи системи", caption: "Плъзгащ прозорец, поглед отвън" },
  { file: "al-pregrada-2.webp", category: "Плъзгащи системи", caption: "Вътрешна преграда с матирани стъкла" },
  { file: "vrata-drazhka-bronz.webp", category: "Алуминиеви врати", caption: "Врата в цвят дърво, детайл" },
  { file: "vrata-montazh.webp", category: "Алуминиеви врати", caption: "Врата по време на монтаж" },
  { file: "vrata-montirana-2.webp", category: "Алуминиеви врати", caption: "Врата в тъмен цвят, монтирана" },
  { file: "vrati-al-darvo.webp", category: "Алуминиеви врати", caption: "Две врати с пълнеж в цвят дърво" },
  { file: "vrata-kafyava.webp", category: "Алуминиеви врати", caption: "Кафява врата с плътен пълнеж" },
  { file: "vrata-venge.webp", category: "Алуминиеви врати", caption: "Тъмна врата със странично стъкло" },
  { file: "vrata-ogledalo.webp", category: "Алуминиеви врати", caption: "Врата с отразяващо стъкло" },
  { file: "al-vrati-ceh.webp", category: "Алуминиеви врати", caption: "Готови врати в цеха" },
  { file: "komarnik-prozorec-1.webp", category: "Комарници", caption: "Комарник на панти за прозорец" },
  { file: "komarnik-vrata.webp", category: "Комарници", caption: "Комарник на панти за врата" },
  { file: "komarnik-roleten-3.webp", category: "Комарници", caption: "Ролетен комарник, спуснат" },
  { file: "komarnik-roleten-vdignat.webp", category: "Комарници", caption: "Ролетен комарник, вдигнат" },
  { file: "komarnik-plise-golyam.webp", category: "Комарници", caption: "Голям плисе комарник" },
  { file: "komarnik-plise-balkon-2.webp", category: "Комарници", caption: "Плисе комарник на балконска врата" },
];

export type ProjectVideo = {
  youtubeId: string;
  title: string;
  /** Наша снимка вместо корицата от YouTube, за да не се иска нищо от Google преди клик. */
  poster: string;
  /** От коя до коя секунда се пуска. Извън тази част се вижда стар телефон на фирмата. */
  start?: number;
  end: number;
};

/**
 * Видеа от канала на фирмата в YouTube – проверени кадър по кадър на 27.12.2026.
 * Ако видео се отреже в YouTube Studio, секундите тук трябва да се сменят.
 */
export const PROJECT_VIDEOS: readonly ProjectVideo[] = [
  { youtubeId: "HdT1AR99aCY", title: "PVC дограма", poster: "/images/snimki/pvc-mostri-ugli.webp", end: 188 },
  { youtubeId: "vuMWeLnRoio", title: "Алуминиеви врати", poster: "/images/snimki/hero-vrati.webp", start: 15, end: 207 },
];
