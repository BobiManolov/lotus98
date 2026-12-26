/**
 * Цени на комарници за калкулатора в „Комарници – Цени“ и за картите в „PVC дограма – Цени“.
 * Всички числа и правилото за каса, панти и цвят са общи с калкулатора за дограма:
 * src/content/dogramaPrices.ts и netUnitPrice в src/lib/dogramaCalc.ts.
 */
import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { netRange, netUnitPrice, readyPrice } from "@/lib/dogramaCalc";

const { nets, install } = DOGRAMA_PRICES;

/** Монтаж и добавки, €/бр. при 100% аванс. */
export const NET_EXTRAS = {
  install: install.netOrBlind,
  springHinges: nets.springHinges,
  frame: nets.frame25,
  coloredPercent: Math.round((nets.coloredFactor - 1) * 100),
  pricesFrom: DOGRAMA_PRICES.updated,
} as const;

/** Цената при 50% аванс за сума, която при 100% аванс е `price100`. */
export const at50 = (price100: number) => (price100 > 0 ? readyPrice(DOGRAMA_PRICES, price100).price50 : 0);

export type NetChoice = {
  type: NetType;
  width: number;
  height: number;
  colored: boolean;
  frame: boolean;
  springHinges: boolean;
};

export type NetQuote =
  | { err: string }
  | {
      err?: undefined;
      /** €/бр. без монтаж, при 100% аванс. */
      unit: number;
      /** Размерът от таблицата, към който се закръглява. */
      tableWidth: number;
      tableHeight: number;
      frameAdd: number;
      hingesAdd: number;
    };

export function quoteNet({ type, width, height, colored, frame, springHinges }: NetChoice): NetQuote {
  const range = netRange(DOGRAMA_PRICES, type);
  const table = nets.tables[type];
  const tableWidth = table.widths.find((step) => width <= step);
  const tableHeight = Object.keys(table.rows)
    .map(Number)
    .sort((a, b) => a - b)
    .find((step) => height <= step);
  if (!tableWidth) return { err: `Широчината трябва да е между ${range.minWidth} и ${range.maxWidth} мм.` };
  if (!tableHeight) return { err: `Височината трябва да е между ${range.minHeight} и ${range.maxHeight} мм.` };

  const color = colored ? "colored" : "white";
  const unit = netUnitPrice(
    DOGRAMA_PRICES,
    { type, springHinges, frame25: frame, frame40: false },
    color,
    width,
    height,
  );
  if (unit === null) return { err: "Размерите са извън обхвата на ценовата таблица." };
  return {
    unit,
    tableWidth,
    tableHeight,
    frameAdd: type === "door" && frame ? nets.frame25[color] : 0,
    hingesAdd: type === "door" && springHinges ? nets.springHinges : 0,
  };
}
