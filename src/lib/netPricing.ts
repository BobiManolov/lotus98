/**
 * Цени на комарници за калкулатора в „Комарници – Цени“ и за картите в „PVC дограма – Цени“.
 * Всички числа и правилото за каса, панти и цвят са общи с калкулатора за дограма:
 * src/content/dogramaPrices.ts и netUnitPrice в src/lib/dogramaCalc.ts.
 */
import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { netRange, netUnitPrice, readyPrice } from "@/lib/dogramaCalc";
import { countIssue, num, sizeIssue, type Issue } from "@/lib/dogramaForm";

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

export function quoteNet({ type, colored, frame, springHinges, ...size }: NetChoice): NetQuote {
  // Закръгля се до милиметър, както в netBasePrice – иначе показаният размер и цената може да са от различни колони.
  const width = Math.round(size.width);
  const height = Math.round(size.height);
  if (!(width > 0) || !(height > 0)) return { err: "Въведете широчина и височина." };
  const range = netRange(DOGRAMA_PRICES, type);
  const table = nets.tables[type];
  const tableWidth = table.widths.find((step) => width <= step);
  const tableHeight = Object.keys(table.rows)
    .map(Number)
    .sort((a, b) => a - b)
    .find((step) => height <= step);
  if (!tableWidth || !tableHeight) {
    return { err: `Този комарник се прави най-много до ${range.maxWidth} × ${range.maxHeight} мм.` };
  }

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

/** Полетата на калкулатора за комарници, както са написани от клиента. */
export type NetFields = Omit<NetChoice, "width" | "height"> & { width: string; height: string; count: string };
export type NetLine = {
  issues: { width?: Issue; height?: Issue; count?: Issue };
  /** Попълнени ли са и двата размера. */
  filled: boolean;
  width: number;
  height: number;
  count: number;
  /** null, докато има празно или грешно поле. */
  quote: Extract<NetQuote, { err?: undefined }> | null;
};

/** Проверява въведеното и смята цената. Грешно поле никога не дава цена. */
export function netLine({ width, height, count, ...choice }: NetFields): NetLine {
  const issues: NetLine["issues"] = {
    width: sizeIssue(width) ?? undefined,
    height: sizeIssue(height) ?? undefined,
    count: countIssue(count) ?? undefined,
  };
  const filled = width.trim() !== "" && height.trim() !== "";
  const size = { width: Math.round(num(width)), height: Math.round(num(height)) };
  const line = { issues, filled, ...size, count: num(count) || 1 };
  if (!filled || Object.values(issues).some((i) => i?.level === "error")) return { ...line, quote: null };
  const quote = quoteNet({ ...choice, ...size });
  if (quote.err === undefined) return { ...line, quote };
  const tooWide = size.width > netRange(DOGRAMA_PRICES, choice.type).maxWidth;
  return { ...line, issues: { ...issues, [tooWide ? "width" : "height"]: { level: "error", text: quote.err } }, quote: null };
}
