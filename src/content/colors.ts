/** Цветовете на дограмата и добавките – един списък за всички ценови страници. Имената са и в PROFILES.colors (site.ts). */
export type ColorSwatch = { label: string; hex: string };

const ANTHRACITE: ColorSwatch = { label: "антрацитно сиво", hex: "#4A4F55" };

/** PVC первазите не се предлагат в антрацит. */
export const SILL_COLORS: readonly ColorSwatch[] = [
  { label: "бял", hex: "#FFFFFF" },
  { label: "златен дъб", hex: "#C4A35A" },
  { label: "орех", hex: "#7B4F2E" },
  { label: "тъмен дъб", hex: "#3B2314" },
  { label: "махагон", hex: "#6B1A1A" },
];

export const DOGRAMA_COLORS: readonly ColorSwatch[] = [...SILL_COLORS, ANTHRACITE];
