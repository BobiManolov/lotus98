/**
 * Цени за страниците в „Цени“, които се смятат от src/content/dogramaPrices.ts,
 * за да са същите като в калкулаторите. Всички са крайни: с ДДС, при 100% аванс.
 */
import { DOGRAMA_PRICES, type DogramaColor } from "@/content/dogramaPrices";
import { finalAmount, type SillKey } from "@/lib/dogramaCalc";

const { sills, install } = DOGRAMA_PRICES;
const final = (gross: number) => Math.round(finalAmount(DOGRAMA_PRICES, gross));

function sillGross(key: SillKey, id: string, color: DogramaColor): number {
  const option = sills[key].find((s) => s.id === id);
  if (!option) throw new Error(`Няма перваз ${key} ${id}`);
  return option[color];
}

/** Перваз или козирка без монтаж, €/м. */
export const sillPerMeter = (key: SillKey, id: string, color: DogramaColor) => final(sillGross(key, id, color));

/** Монтаж на перваз, €/м. */
export const SILL_INSTALL_PER_METER = final(install.sillPerMeter);

/** Бял перваз с монтаж за прозорец с тази ширина, € – същото перо като в калкулатора за дограма. */
export const sillWithInstall = (key: SillKey, id: string, widthMm: number) =>
  final((sillGross(key, id, "white") + install.sillPerMeter) * (widthMm / 1000));
