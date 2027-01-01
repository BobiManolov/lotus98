/**
 * Цени на PVC прозорци и врати: с ДДС и монтаж, при 100% аванс, както са на lotos98.eu.
 * От кога са валидни пише в PRICES_VALID_FROM (src/content/site.ts). tests/pagePrices.test.ts пази всяка цена.
 * Комарниците и первазите се смятат от src/content/dogramaPrices.ts, за да са като в калкулаторите.
 */

import type { ByColor, NetType } from "@/content/dogramaPrices";
import { TRANSPORT } from "@/content/site";
import { at50, NET_EXTRAS, quoteNet } from "@/lib/netPricing";
import { sillWithInstall } from "@/lib/pagePrices";

export type PvcAccessoryRow = {
  label: string;
  /** Пълна стойност като в източника, напр. "44 €" или "няма" */
  value: string;
  /** Втори ред под етикета, напр. цената при 50% аванс. */
  note?: string;
};

/**
 * Вертикални крила отляво надясно.
 * `tilt-turn` = две линии (V), като на старата схема за клапващо-обръщаемо крило.
 */
export type PvcPanelSpec =
  | { type: "fixed" }
  | { type: "opening"; openingStyle?: "casement" | "tilt-turn" };

export type PvcRectangleDiagram = {
  shape: "rectangle";
  widthMm: number;
  heightMm: number;
  panels: PvcPanelSpec[];
  /** Относителни ширини на колоните (същия брой като `panels`). Липсва = равни части. */
  columnWeights?: number[];
  /**
   * Лява третина отделно + дясна зона 2/3 без междинно муле (едно голямо фиксирано крило).
   * Изисква точно 2 елемента в `panels`: [отваряемо, фиксирано].
   */
  mergeAfterFirst?: boolean;
  /**
   * Рендерира само лявото крило от равна двойка с обща ширина `…TotalWidthMm`×`heightMm` (еднакви пиксели като колоната в пълната двойка).
   * Изисква точно един панел; ползва се с `widthMm` = половината надписана ширина за етикета.
   */
  leftPaneOfTwoPaneTotalWidthMm?: number;
  /** Надписи в SVG `DimLabels`; липсва → `widthMm` / `heightMm` (геометрията остава от тях). */
  diagramDimWidthMm?: number;
  diagramDimHeightMm?: number;
  /**
   * Единично tilt-turn крило: дръжка и V към дясната вътрешна линия на opening (като `leftPaneOfTwoPaneTotalWidthMm`, без референтна двойка).
   * Ползва се с нормален `fit(widthMm×heightMm)` — напр. квадрат 500×500.
   */
  innerRightTiltTurnSinglePane?: boolean;
  /** Равномерен мащаб на цялата PVC диаграма (рамка, стъкло, дръжка, линии); липсва = 1. */
  diagramUniformScale?: number;
  /** Хоризонтален делител в крилото: на каква част от височината е, отгоре надолу (0–1). */
  horizontalDividerRatio?: number;
};

/** Врата + горен/хоризонтален прозоречен ред (L по план на общата кутия). */
export type PvcLShapeDiagram = {
  shape: "l-shape";
  /** Обща ограждаща кутия за надписи (мм) */
  widthMm: number;
  heightMm: number;
  doorWidthMm: number;
  doorOpening: boolean;
  /** Височина на хоризонталната прозоречна част вдясно (мм) */
  transomHeightMm: number;
  /** Крила на прозореца над стената/долна зона, отляво надясно */
  transomPanels: PvcPanelSpec[];
  /** Ширини на колоните в транзомната зона (мм), същия брой като `transomPanels`; липсва = равни части. */
  transomColumnWeights?: number[];
  /**
   * Тесно отваряемо крило вдясно от квадратния транзом (мм ширина на крилото).
   * Ползва се само с каталожната двойка врата+квадрат (`LDoorWindow2050PairContent` стил), без преоразмеряване на вратата и квадрата.
   */
  rightNarrowWidthMm?: number;
};

export type PvcWindowDiagramSpec = PvcRectangleDiagram | PvcLShapeDiagram;

/** Цена с монтаж в евро: white = бял, colored = декор. */
export type PvcBrandPrices = { viva: ByColor; aluplast: ByColor };

export type PvcPricingCardData = {
  id: string;
  /** Показва се над цените, когато от чертежа не се разбира какво е изделието. */
  title?: string;
  diagram: PvcWindowDiagramSpec;
  /** Показване на размерите — точните числа от източника */
  dimensionsDisplay: string;
  prices: PvcBrandPrices;
  accessories: PvcAccessoryRow[];
};

/** Еднаква L-двойка (врата + фиксиран квадратен транзом) за две отделни ценови реда — същият SVG като при `l-door-window`. */
export const PVC_L_DOOR_PAIR_DIAGRAM: PvcLShapeDiagram = {
  shape: "l-shape",
  widthMm: 2050,
  heightMm: 2250,
  doorWidthMm: 700,
  doorOpening: true,
  transomHeightMm: 1350,
  transomPanels: [{ type: "fixed" }],
};

export const PVC_L_DOOR_PAIR_DIMENSIONS_DISPLAY =
  "Вертикална част (врата): 700×2250 mm. Хоризонтална част (прозорец): 1350×1350 mm. Обща ширина: 2050 mm.";

/** Врата + квадрат + тесно отваряемо крило (картка `l-door-double`) — същите пропорции като `PVC_L_DOOR_PAIR_DIAGRAM` плюс тясно крило вдясно. */
export const PVC_L_DOOR_TRIPLE_DIAGRAM: PvcLShapeDiagram = {
  shape: "l-shape",
  widthMm: 2750,
  heightMm: 2250,
  doorWidthMm: 700,
  doorOpening: true,
  transomHeightMm: 1350,
  transomPanels: [{ type: "fixed" }, { type: "opening", openingStyle: "tilt-turn" }],
  rightNarrowWidthMm: 700,
};

/** Квадрат ~430 mm (с лек uniform scale в SVG), tilt-turn — същият визуален език. */
export const PVC_STD_2PANE_1500_1400_DIAGRAM: PvcRectangleDiagram = {
  shape: "rectangle",
  widthMm: 430,
  heightMm: 430,
  diagramDimWidthMm: 500,
  diagramDimHeightMm: 500,
  panels: [{ type: "opening", openingStyle: "tilt-turn" }],
  innerRightTiltTurnSinglePane: true,
  diagramUniformScale: 0.86,
};

/** Единично крило 700×2000 mm, tilt-turn, дръжка/V към дясната вътрешна страна — същият SVG компонент като другите правоъгълни диаграми. */
export const PVC_SINGLE_DOOR_700_2000_DIAGRAM: PvcRectangleDiagram = {
  shape: "rectangle",
  widthMm: 700,
  heightMm: 2000,
  panels: [{ type: "opening", openingStyle: "tilt-turn" }],
  innerRightTiltTurnSinglePane: true,
};

/** Първа карта: двукрилен 1500×1400 (ляво tilt-turn, дясно fixed) — като референтния screenshot. */
export const PVC_FIRST_CARD_1500_1400_DIAGRAM: PvcRectangleDiagram = {
  shape: "rectangle",
  widthMm: 1500,
  heightMm: 1400,
  panels: [{ type: "opening", openingStyle: "tilt-turn" }, { type: "fixed" }],
};

/** Същата 1500×1400 визия, но само лявото крило (дясната част е премахната). */
export const PVC_FIRST_CARD_LEFT_PANE_ONLY_DIAGRAM: PvcRectangleDiagram = {
  shape: "rectangle",
  widthMm: 750,
  heightMm: 1400,
  diagramDimWidthMm: 700,
  diagramDimHeightMm: 2000,
  panels: [{ type: "opening", openingStyle: "tilt-turn" }],
  leftPaneOfTwoPaneTotalWidthMm: 1500,
  horizontalDividerRatio: 0.62,
};

/**
 * Бял комарник с монтаж за крило с този размер (мм), при 100% аванс.
 * Размерът на крилото се смята както в калкулатора за дограма.
 */
function netRow(label: string, type: NetType, wingWidth: number, wingHeight: number): PvcAccessoryRow {
  const net = quoteNet({ type, width: wingWidth, height: wingHeight, colored: false, frame: false, springHinges: false });
  if (net.err !== undefined) throw new Error(`${label} ${wingWidth} × ${wingHeight}: ${net.err}`);
  const price = net.unit + NET_EXTRAS.install;
  return { label: `${label} с монтаж`, value: `${price} €`, note: `${at50(price)} € при 50% аванс` };
}

/** Бели первази 200 мм с монтаж за прозорец с тази ширина (мм), при 100% аванс. */
const sillRows = (widthMm: number): PvcAccessoryRow[] => [
  { label: "вътрешен PVC перваз 200 мм", value: `${sillWithInstall("internal", "200", widthMm)} €` },
  { label: "външен ал. перваз (козирка) 200 мм", value: `${sillWithInstall("external", "200", widthMm)} €` },
];

/** Ред на картите: първо стандартни прозорци, после комбинации (както в източника — групи запазени). */
export const PVC_PRICING_CARDS: PvcPricingCardData[] = [
  {
    id: "std-2pane-1500-1400",
    diagram: PVC_FIRST_CARD_1500_1400_DIAGRAM,
    dimensionsDisplay: "1500 mm × 1400 mm",
    prices: { viva: { white: 314, colored: 365 }, aluplast: { white: 347, colored: 455 } },
    accessories: [
      ...sillRows(1500),
      netRow("комарник на панти", "window", 692, 1324),
      netRow("ролетен комарник", "roller", 692, 1324),
    ],
  },
  {
    id: "std-2050-1350-merged-right",
    diagram: {
      shape: "rectangle",
      widthMm: 2050,
      heightMm: 1350,
      mergeAfterFirst: true,
      panels: [{ type: "opening", openingStyle: "tilt-turn" }, { type: "fixed" }],
    },
    dimensionsDisplay: "2050 mm × 1350 mm",
    prices: { viva: { white: 379, colored: 434 }, aluplast: { white: 415, colored: 529 } },
    accessories: [
      ...sillRows(2050),
      netRow("комарник на панти", "window", 645, 1274),
      netRow("ролетен комарник", "roller", 645, 1274),
    ],
  },
  {
    id: "std-3pane-center-2050-1350",
    diagram: {
      shape: "rectangle",
      widthMm: 2050,
      heightMm: 1350,
      panels: [{ type: "fixed" }, { type: "opening", openingStyle: "tilt-turn" }, { type: "fixed" }],
    },
    dimensionsDisplay: "2050 mm × 1350 mm",
    prices: { viva: { white: 398, colored: 459 }, aluplast: { white: 438, colored: 565 } },
    accessories: [
      ...sillRows(2050),
      netRow("комарник на панти", "window", 631, 1274),
      netRow("ролетен комарник", "roller", 631, 1274),
    ],
  },
  {
    id: "std-3pane-sides-2050-1350",
    diagram: {
      shape: "rectangle",
      widthMm: 2050,
      heightMm: 1350,
      panels: [
        { type: "opening", openingStyle: "tilt-turn" },
        { type: "fixed" },
        { type: "opening", openingStyle: "tilt-turn" },
      ],
    },
    dimensionsDisplay: "2050 mm × 1350 mm",
    prices: { viva: { white: 460, colored: 539 }, aluplast: { white: 511, colored: 676 } },
    accessories: [
      ...sillRows(2050),
      netRow("комарник на панти", "window", 631, 1274),
      netRow("ролетен комарник", "roller", 631, 1274),
    ],
  },
  {
    id: "std-4pane-center-3300-1600",
    diagram: {
      shape: "rectangle",
      widthMm: 3300,
      heightMm: 1600,
      panels: [
        { type: "fixed" },
        { type: "opening", openingStyle: "tilt-turn" },
        { type: "opening", openingStyle: "tilt-turn" },
        { type: "fixed" },
      ],
    },
    dimensionsDisplay: "3300 mm × 1600 mm",
    prices: { viva: { white: 741, colored: 850 }, aluplast: { white: 811, colored: 1039 } },
    accessories: [
      ...sillRows(3300),
      netRow("комарник на панти", "window", 776, 1524),
      netRow("ролетен комарник", "roller", 776, 1524),
    ],
  },
  {
    id: "wide-three-2800-1700",
    diagram: {
      shape: "rectangle",
      widthMm: 2800,
      heightMm: 1700,
      panels: [
        { type: "opening", openingStyle: "tilt-turn" },
        { type: "fixed" },
        { type: "opening", openingStyle: "tilt-turn" },
      ],
    },
    dimensionsDisplay: "2800 mm × 1700 mm",
    prices: { viva: { white: 672, colored: 771 }, aluplast: { white: 736, colored: 946 } },
    accessories: [
      ...sillRows(2800),
      netRow("комарник на панти", "window", 881, 1624),
      netRow("ролетен комарник", "roller", 881, 1624),
    ],
  },
  {
    id: "l-door-window",
    title: "Балконска врата с хоризонтален делител и прозорец",
    diagram: PVC_L_DOOR_PAIR_DIAGRAM,
    dimensionsDisplay: PVC_L_DOOR_PAIR_DIMENSIONS_DISPLAY,
    prices: { viva: { white: 482, colored: 562 }, aluplast: { white: 534, colored: 701 } },
    accessories: [
      ...sillRows(1350),
      netRow("комарник на панти", "door", 624, 2174),
      netRow("комарник плисе", "plisse", 624, 2174),
    ],
  },
  {
    id: "l-door-double",
    title: "Балконска врата с хоризонтален делител и двоен прозорец",
    diagram: PVC_L_DOOR_TRIPLE_DIAGRAM,
    dimensionsDisplay:
      "Вертикална част (врата): 700×2250 mm. Хоризонтална част (двоен прозорец): 2050×1350 mm. Обща ширина: 2750 mm.",
    prices: { viva: { white: 658, colored: 768 }, aluplast: { white: 729, colored: 960 } },
    accessories: [
      ...sillRows(2050),
      netRow("комарник на панти", "window", 645, 1274),
      netRow("ролетен комарник", "roller", 645, 1274),
    ],
  },
  {
    id: "single-door-700-2000",
    title: "Балконска врата с хоризонтален делител",
    diagram: PVC_FIRST_CARD_LEFT_PANE_ONLY_DIAGRAM,
    dimensionsDisplay: "700 mm × 2000 mm",
    prices: { viva: { white: 266, colored: 317 }, aluplast: { white: 299, colored: 406 } },
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "няма" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "няма" },
      netRow("комарник на панти", "door", 624, 1924),
      netRow("комарник плисе", "plisse", 624, 1924),
    ],
  },
  {
    id: "square-500-500",
    diagram: PVC_STD_2PANE_1500_1400_DIAGRAM,
    dimensionsDisplay: "500 mm × 500 mm",
    prices: { viva: { white: 155, colored: 173 }, aluplast: { white: 167, colored: 204 } },
    accessories: [
      ...sillRows(500),
      netRow("комарник на панти", "window", 424, 424),
      netRow("ролетен комарник", "roller", 424, 424),
    ],
  },
];

/** Външни PVC врати с брава. `diagramRefTotal` е само за пропорциите на чертежа. */
export const PVC_DOOR_CARDS: { widthMm: number; heightMm: number; diagramRefTotal: number; prices: PvcBrandPrices }[] = [
  { widthMm: 700, heightMm: 2000, diagramRefTotal: 1500, prices: { viva: { white: 390, colored: 451 }, aluplast: { white: 478, colored: 600 } } },
  { widthMm: 800, heightMm: 2000, diagramRefTotal: 1647, prices: { viva: { white: 408, colored: 472 }, aluplast: { white: 500, colored: 627 } } },
  { widthMm: 900, heightMm: 2000, diagramRefTotal: 1789, prices: { viva: { white: 430, colored: 496 }, aluplast: { white: 525, colored: 657 } } },
  { widthMm: 1000, heightMm: 2000, diagramRefTotal: 1935, prices: { viva: { white: 453, colored: 521 }, aluplast: { white: 551, colored: 687 } } },
];

export const PVC_GLAZING_SURCHARGES = [
  { label: "бяло/Ка 24 мм", value: "+ 6 €/м²" },
  { label: "4 сезона/бяло 24 мм", value: "+ 8 €/м²" },
  { label: "4 сезона/бяло/Ка 32 мм", value: "+ 47 €/м²" },
] as const;

/** Една цена за всички крила, както е на lotos98.eu. Калкулаторът смята крилата над 900 мм по-евтино – така е решено. */
export const PVC_TWO_WAY_MECHANISM = "21 €";

export const PVC_PRICE_INCLUDES =
  "ДДС, вземане на размери, монтаж, демонтаж на старата дървена дограма, PVC профил (бял или декор), стъклопакет Бяло/Бяло – 24 мм, обков Siegenia, отстъпки – 7% + 5% за авансово плащане на цялата сума.";

export const PVC_NOTES = [
  TRANSPORT.sofia,
  TRANSPORT.outside,
] as const;

export const PVC_COLOR_SWATCHES = [
  { label: "бял", swatchClass: "bg-white ring-1 ring-slate-200" },
  { label: "златен дъб", swatchClass: "bg-[#c4a574]" },
  { label: "орех", swatchClass: "bg-[#6b4e3d]" },
  { label: "тъмен дъб", swatchClass: "bg-[#3d2f26]" },
  { label: "махагон", swatchClass: "bg-[#4a2323]" },
  { label: "антрацитно сиво", swatchClass: "bg-[#3d4450]" },
] as const;
