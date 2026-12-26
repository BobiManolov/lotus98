/**
 * PVC цени — данни 1:1 от източника (април 2026, София).
 * Не променяйте стойностите без нова официална таблица.
 * Изключение са комарниците: смятат се от src/content/dogramaPrices.ts, за да са като в калкулаторите.
 */

import type { NetType } from "@/content/dogramaPrices";
import { TRANSPORT } from "@/content/site";
import { at50, NET_EXTRAS, quoteNet } from "@/lib/netPricing";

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

export type PvcPricingCardData = {
  id: string;
  diagram: PvcWindowDiagramSpec;
  /** Показване на размерите — точните числа от източника */
  dimensionsDisplay: string;
  vivaWithInstall: string;
  vivaWithoutInstall: string;
  aluplastWithInstall: string;
  aluplastWithoutInstall: string;
  accessories: PvcAccessoryRow[];
};

/** Еднаква L-двойка (врата + фиксиран квадратен транзом) за две отделни ценови реда — същият SVG като при `l-door-window`. */
export const PVC_L_DOOR_PAIR_DIAGRAM: PvcLShapeDiagram = {
  shape: "l-shape",
  widthMm: 2250,
  heightMm: 2250,
  doorWidthMm: 900,
  doorOpening: true,
  transomHeightMm: 1350,
  transomPanels: [{ type: "fixed" }],
};

export const PVC_L_DOOR_PAIR_DIMENSIONS_DISPLAY =
  "Вертикална част (врата): 900×2250 mm. Хоризонтална част (прозорец): 1350×1350 mm. Обща ширина: 2250 mm.";

/** Врата + квадрат + тесно отваряемо крило (картка `l-door-double`) — същите пропорции като `PVC_L_DOOR_PAIR_DIAGRAM` плюс тясно крило вдясно. */
export const PVC_L_DOOR_TRIPLE_DIAGRAM: PvcLShapeDiagram = {
  shape: "l-shape",
  widthMm: 2750,
  heightMm: 2250,
  doorWidthMm: 900,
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

/** Ред на картите: първо стандартни прозорци, после комбинации (както в източника — групи запазени). */
export const PVC_PRICING_CARDS: PvcPricingCardData[] = [
  {
    id: "std-2pane-1500-1400",
    diagram: PVC_FIRST_CARD_1500_1400_DIAGRAM,
    dimensionsDisplay: "1500 mm × 1400 mm",
    vivaWithInstall: "260 €",
    vivaWithoutInstall: "190 €",
    aluplastWithInstall: "280 €",
    aluplastWithoutInstall: "220 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "23 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "30 €" },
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
    vivaWithInstall: "310 €",
    vivaWithoutInstall: "220 €",
    aluplastWithInstall: "340 €",
    aluplastWithoutInstall: "250 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "32 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "42 €" },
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
    vivaWithInstall: "320 €",
    vivaWithoutInstall: "240 €",
    aluplastWithInstall: "360 €",
    aluplastWithoutInstall: "270 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "32 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "42 €" },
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
    vivaWithInstall: "370 €",
    vivaWithoutInstall: "280 €",
    aluplastWithInstall: "420 €",
    aluplastWithoutInstall: "330 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "32 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "42 €" },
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
    vivaWithInstall: "610 €",
    vivaWithoutInstall: "440 €",
    aluplastWithInstall: "670 €",
    aluplastWithoutInstall: "500 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "52 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "67 €" },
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
    vivaWithInstall: "550 €",
    vivaWithoutInstall: "400 €",
    aluplastWithInstall: "610 €",
    aluplastWithoutInstall: "460 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "44 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "57 €" },
      netRow("комарник на панти", "window", 881, 1624),
      netRow("ролетен комарник", "roller", 881, 1624),
    ],
  },
  {
    id: "l-door-window",
    diagram: PVC_L_DOOR_PAIR_DIAGRAM,
    dimensionsDisplay: PVC_L_DOOR_PAIR_DIMENSIONS_DISPLAY,
    vivaWithInstall: "390 €",
    vivaWithoutInstall: "290 €",
    aluplastWithInstall: "440 €",
    aluplastWithoutInstall: "330 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "22 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "28 €" },
      netRow("комарник на панти", "door", 824, 2174),
      netRow("комарник плисе", "plisse", 824, 2174),
    ],
  },
  {
    id: "l-door-double",
    diagram: PVC_L_DOOR_TRIPLE_DIAGRAM,
    dimensionsDisplay:
      "Вертикална част (врата): 700×2250 mm. Хоризонтална част (двоен прозорец): 2050×1350 mm. Обща ширина: 2750 mm.",
    vivaWithInstall: "540 €",
    vivaWithoutInstall: "400 €",
    aluplastWithInstall: "600 €",
    aluplastWithoutInstall: "460 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "32 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "42 €" },
      netRow("комарник на панти", "window", 645, 1274),
      netRow("ролетен комарник", "roller", 645, 1274),
    ],
  },
  {
    id: "single-door-700-2000",
    diagram: PVC_FIRST_CARD_LEFT_PANE_ONLY_DIAGRAM,
    dimensionsDisplay: "700 mm × 2000 mm",
    vivaWithInstall: "210 €",
    vivaWithoutInstall: "170 €",
    aluplastWithInstall: "240 €",
    aluplastWithoutInstall: "190 €",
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
    vivaWithInstall: "130 €",
    vivaWithoutInstall: "80 €",
    aluplastWithInstall: "140 €",
    aluplastWithoutInstall: "90 €",
    accessories: [
      { label: "вътрешен PVC перваз 200 мм", value: "8 €" },
      { label: "външен ал. перваз (козирка) 200 мм", value: "10 €" },
      netRow("комарник на панти", "window", 424, 424),
      netRow("ролетен комарник", "roller", 424, 424),
    ],
  },
];

export const PVC_GLAZING_SURCHARGES = [
  { label: "бяло/Ка 24 мм", value: "+ 5 €/м²" },
  { label: "4 сезона/бяло 24 мм", value: "+ 7 €/м²" },
  { label: "4 сезона/бяло/Ка 32 мм", value: "+ 42 €/м²" },
] as const;

export const PVC_COLOR_SURCHARGES = [
  { brand: "VIVA PLAST", value: "+25%" },
  { brand: "ALUPLAST", value: "+30%" },
] as const;

export const PVC_TWO_WAY_MECHANISM = "20 €";

export const PVC_PRICE_INCLUDES =
  "ДДС, вземане на размери, монтаж, демонтаж на старата дървена дограма, бял PVC профил, стъклопакет Бяло/Бяло – 24 мм, обков Siegenia, отстъпки – 7% + 5% за авансово плащане на цялата сума.";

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
