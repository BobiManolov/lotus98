/**
 * Сметките на калкулатора за дограма. Само чисти функции, без React и без достъп до страницата.
 *
 * Редът на събиране и закръгляването са като в калкулатора на фирмата, с потвърдените поправки,
 * и се пазят от tests/dogramaCalc.test.ts. Не ги „подреждайте“, без да пуснете `npm test`.
 * Цените идват от src/content/dogramaPrices.ts, поправките – от src/content/dogramaFixes.ts.
 */
import type { DogramaFixes } from "@/content/dogramaFixes";
import type { DogramaColor, DogramaPrices, NetType } from "@/content/dogramaPrices";

export type ProductId =
  | "vivaplast"
  | "aluplast"
  | "vivaplastDoor"
  | "aluplastDoor"
  | "alWindow"
  | "alDoor"
  | "alSlidingSingle"
  | "alSlidingDouble"
  | "alSlidingTriple";

/** Избор на стъкло: id от списъка с цени или един от специалните. */
export type GlassId = string;
export const GLASS_NONE = "none";
export const GLASS_PANEL = "panel";
export const GLASS_PANEL_MIRROR = "panel-mirror";

/** Всички размери са в милиметри. */
export type DividerInput = { length: number; count: number };
export type NetInput = {
  type: NetType;
  count: number;
  springHinges: boolean;
  frame25: boolean;
  frame40: boolean;
};
export type WingInput = {
  width: number;
  height: number;
  count: number;
  /** Колко от крилата са двуосови. */
  tilt: number;
  net: NetInput | null;
};
/** offset – добавка към ширината на рамката; length – ползва се само когато няма рамка. */
export type SillInput = { id: string; offset: number; length: number };
export type AdapterInput = { length: number; count: number };
export type Demolition = "none" | "wood" | "pvc" | "metal";

export type DogramaInput = {
  product: ProductId;
  color: DogramaColor;
  /** Само за алуминиева врата. */
  threshold: "open" | "closed";
  cylinder: "key" | "wc";
  doorTrim: "none" | "28" | "50";
  /** За алуминиев прозорец и врата в бяло. */
  frameProfile: "high" | "low";
  glass: GlassId;
  /** Колко процента от площта са с първото стъкло; останалото е с glass2. */
  glassPercent: number;
  glass2: GlassId;
  argon: boolean;
  pvcSpacer: boolean;
  /** Размери на рамката. */
  width: number;
  height: number;
  /** 0 = само крило, без рамка. */
  frameCount: number;
  dividers: DividerInput[];
  wings: WingInput[];
  snappers: number;
  angles: number;
  irregularPanes: number;
  blinds: "none" | DogramaColor;
  sills: { internal: SillInput | null; external: SillInput | null; canopy: SillInput | null };
  adapters: { straight: AdapterInput | null; free: AdapterInput | null };
  install: boolean;
  demolition: Demolition;
  disposal: boolean;
};

/** Крайни цени по пера при 100% аванс, закръглени поотделно. */
export type Breakdown = {
  dograma: number;
  internalSill: number;
  externalSill: number;
  canopy: number;
  straightAdapter: number;
  freeAdapter: number;
  install: number;
  demolition: number;
  disposal: number;
  nets: number;
  blinds: number;
  wcCylinder: number;
  doorTrim: number;
  irregular: number;
};

export type PriceResult = {
  /** Сборът преди процентите за аванс, без закръгляне. */
  gross: number;
  /** Същият сбор, закръглен до евро – от него се смята общата оферта. */
  grossRounded: number;
  price50: number;
  price100: number;
};
export type DogramaResult = PriceResult & { breakdown: Breakdown | null };

export function isPvc(product: ProductId): boolean {
  return product === "vivaplast" || product === "aluplast" || product === "vivaplastDoor" || product === "aluplastDoor";
}
export function isPvcWindow(product: ProductId): boolean {
  return product === "vivaplast" || product === "aluplast";
}
export function isSliding(product: ProductId): boolean {
  return product === "alSlidingSingle" || product === "alSlidingDouble" || product === "alSlidingTriple";
}
export function isDoor(product: ProductId): boolean {
  return product === "vivaplastDoor" || product === "aluplastDoor" || product === "alDoor";
}
/** Двуосово отваряне има само при прозорците. */
export function allowsTilt(product: ProductId): boolean {
  return isPvcWindow(product) || product === "alWindow";
}

export function allowedNets(product: ProductId): NetType[] {
  if (allowsTilt(product)) return ["static", "window", "door", "roller", "plisse", "plisse2"];
  if (isSliding(product)) return ["static", "plisse", "plisse2"];
  return ["door", "plisse", "plisse2"];
}
export const NETS_WITH_FRAME_40: NetType[] = ["window", "door", "plisse", "plisse2"];

export function isTripleGlass(prices: DogramaPrices, id: GlassId): boolean {
  return prices.glass.find((g) => g.id === id)?.group === "triple";
}

/** Стъклопакет ли е (поне две стъкла). Аргон и дистанционер има само в стъклопакет. */
export function isInsulatingGlass(prices: DogramaPrices, id: GlassId): boolean {
  const group = prices.glass.find((g) => g.id === id)?.group;
  return group !== undefined && group !== "single";
}

export function glassPrice(prices: DogramaPrices, id: GlassId, color: DogramaColor): number {
  if (id === GLASS_PANEL) return prices.panel[color];
  if (id === GLASS_PANEL_MIRROR) return prices.panel[color] + prices.panelMirror;
  return prices.glass.find((g) => g.id === id)?.price ?? 0;
}

// ── Комарници ────────────────────────────────────────────────────────────────

export type NetRange = { minWidth: number; maxWidth: number; minHeight: number; maxHeight: number };

export function netRange(prices: DogramaPrices, type: NetType): NetRange {
  const t = prices.nets.tables[type];
  const heights = Object.keys(t.rows).map(Number).sort((a, b) => a - b);
  return {
    minWidth: t.widths[0],
    maxWidth: t.widths[t.widths.length - 1],
    minHeight: heights[0],
    maxHeight: heights[heights.length - 1],
  };
}

/** Цената от таблицата, закръглена към по-големия размер. null = няма такъв размер. */
export function netBasePrice(prices: DogramaPrices, type: NetType, widthMm: number, heightMm: number): number | null {
  const t = prices.nets.tables[type];
  const w = Math.round(widthMm);
  const h = Math.round(heightMm);
  const col = t.widths.findIndex((step) => w <= step);
  const row = Object.keys(t.rows)
    .map(Number)
    .sort((a, b) => a - b)
    .find((step) => h <= step);
  if (col === -1 || row === undefined) return null;
  return t.rows[row][col];
}

export function netUnitPrice(
  prices: DogramaPrices,
  net: Omit<NetInput, "count">,
  color: DogramaColor,
  widthMm: number,
  heightMm: number,
): number | null {
  const base = netBasePrice(prices, net.type, widthMm, heightMm);
  if (base === null) return null;
  let unit = color === "colored" ? Math.round(base * prices.nets.coloredFactor) : base;
  if (net.type === "door" && net.springHinges) unit += prices.nets.springHinges;
  if (net.type === "door" && net.frame25) unit += prices.nets.frame25[color];
  if (NETS_WITH_FRAME_40.includes(net.type) && net.frame40) {
    unit += prices.nets.frame25[color] * prices.nets.frame40Factor;
  }
  return unit;
}

// ── Общи помощни ─────────────────────────────────────────────────────────────

/** Цени „на готово“ (комарници, щори, патрон…) се вдигат така, че след процентите за аванс да излезе точно цената. */
function beforeAdvance(prices: DogramaPrices, amount: number): number {
  return amount / (1 - prices.advance.at50 / 100) / (1 - prices.advance.at100 / 100);
}

function withAdvance(prices: DogramaPrices, gross: number): PriceResult {
  const price50 = gross - gross * (prices.advance.at50 / 100);
  const price100 = price50 * (1 - prices.advance.at100 / 100);
  return {
    gross,
    grossRounded: Number(gross.toFixed(0)),
    price50: Number(price50.toFixed(0)),
    price100: Number(price100.toFixed(0)),
  };
}

/** Крайната сума при 100% аванс, без закръгляне. */
export const finalAmount = (prices: DogramaPrices, gross: number) =>
  gross * (1 - prices.advance.at50 / 100) * (1 - prices.advance.at100 / 100);

/** Цена „на готово“: при 100% аванс е точно `amount`, при 50% аванс – малко повече. */
export function readyPrice(prices: DogramaPrices, amount: number): PriceResult {
  return withAdvance(prices, beforeAdvance(prices, amount));
}

const m = (mm: number) => mm / 1000 || 0;

/** Монтаж на един комарник или една щора. */
const netInstall = (prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput) =>
  input.install || !fixes.noNetInstallWithoutInstall ? prices.install.netOrBlind : 0;

function averagedGlassArea(minArea: number, area: number, panes: number): number {
  let avg = area / panes;
  if (avg < minArea) avg = minArea;
  return avg * panes;
}

// ── Дограма ──────────────────────────────────────────────────────────────────

/** Цената на едно изделие (или на няколко еднакви). null = липсват размери. */
export function calcDograma(prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput): DogramaResult | null {
  if (!(input.frameCount > 0)) return calcWithoutFrame(prices, fixes, input);

  const { product, color, frameCount } = input;
  const width = m(input.width);
  const height = m(input.height);
  if (!(width > 0) || !(height > 0)) return null;

  const { profiles, hardware, work } = prices;
  const area = width * height;
  const perimeter = 2 * (width + height);
  const finalArea = area > 0 && area < prices.minFrameArea ? prices.minFrameArea : area;

  const wings = input.wings.map((w) => ({ ww: m(w.width), wh: m(w.height), wc: w.count || 0, wd: w.tilt || 0 }));
  const validWings = wings.filter((w) => w.ww > 0 && w.wh > 0 && w.wc > 0);
  const totalWingCount = wings.reduce((sum, w) => sum + w.wc, 0);
  let wingsPerimeter = 0;
  let wingsArea = 0;
  for (const { ww, wh, wc } of validWings) {
    wingsPerimeter += 2 * (ww + wh) * wc;
    wingsArea += ww * wh * wc;
  }

  let dividerLength = 0;
  let dividerCount = 0;
  for (const d of input.dividers) {
    dividerLength += m(d.length) * (d.count || 0);
    dividerCount += d.count || 0;
  }

  // Стъкло
  const glassUnit = blendedGlassPrice(prices, input);
  const irregular = irregularGlass(prices, input, glassUnit, fixes.irregularGlassOnce ? 1 : frameCount);
  const paneArea = averagedGlassArea(
    prices.minGlassArea,
    area - 0.038 * perimeter - 0.04 * dividerLength - 0.058 * wingsPerimeter,
    dividerCount + 1,
  );

  // Монтаж
  const singleRail = product === "alSlidingSingle";
  const installRate = installPerSqm(prices, fixes, input);
  const workArea = singleRail ? wingsArea : finalArea;
  const installArea = singleRail && !fixes.singleRailInstallOnce ? wingsArea * frameCount : workArea;
  const installCost = installRate * installArea;
  const demolitionCost = demolitionPerSqm(prices, input) * installArea;
  const disposalCost = disposalPerSqm(prices, input) * installArea;

  const sillCost = sillsForWidth(prices, input, width);
  const adapterCost = adaptersCost(prices, input);

  let unitTotal: number;

  if (isPvcWindow(product)) {
    const frame = profiles[product as "vivaplast" | "aluplast"].frame[color];
    let wingsCost = 0;
    let hardwareCost = 0;
    for (const { ww, wh, wc, wd } of wings) {
      hardwareCost += pvcWindowLock(prices, ww, wh) * wc;
      wingsCost += 2 * (ww + wh) * frame * wc + wd * pvcTilt(prices, ww);
    }
    unitTotal =
      finalArea * work.perSqm +
      perimeter * frame +
      dividerLength * frame +
      wingsCost +
      dividerCount * work.perDivider +
      hardwareCost +
      (paneArea * glassUnit + irregular) +
      installCost +
      demolitionCost +
      disposalCost +
      sillCost +
      adapterCost;
    if (fixes.chargeSnapper) unitTotal += (input.snappers || 0) * hardware.pvcSnapper;
  } else if (isSliding(product)) {
    const rail = singleRail ? "single" : product === "alSlidingDouble" ? "double" : "triple";
    const frame = profiles.aluminium.slidingFrame[rail][color];
    const wing = profiles.aluminium.slidingWing[color];
    const panes = totalWingCount + dividerCount > 0 ? totalWingCount + dividerCount : 1;
    const glassBase = singleRail
      ? wingsArea - 0.04 * dividerLength - 0.058 * wingsPerimeter
      : area - 0.038 * perimeter - 0.04 * dividerLength - 0.058 * wingsPerimeter;
    let avg = glassBase / panes;
    if (avg < prices.minGlassArea && wingsArea > 0) avg = prices.minGlassArea;
    unitTotal =
      perimeter * frame +
      wingsPerimeter * wing +
      dividerLength * wing +
      (avg * panes * glassUnit + irregular) +
      installCost +
      demolitionCost +
      disposalCost +
      workArea * work.perSqm +
      dividerCount * work.perDivider +
      totalWingCount * hardware.alSliding +
      sillCost +
      adapterCost;
  } else {
    // Врати и алуминиеви прозорци
    const al = profiles.aluminium;
    let framePrice: number;
    let wingPrice: number;
    let dividerPrice: number;
    let lockPrice: number;
    let tiltCost = 0;
    let frameLength = perimeter;
    let wingsLength = wingsPerimeter;
    let kickPlate = 0;

    if (product === "vivaplastDoor" || product === "aluplastDoor") {
      const p = profiles[product === "aluplastDoor" ? "aluplast" : "vivaplast"];
      framePrice = p.frame[color];
      dividerPrice = p.frame[color];
      wingPrice = p.doorWing[color];
      lockPrice = hardware.pvcDoor;
    } else {
      framePrice = color === "white" && input.frameProfile === "low" ? al.frameLowWhite : al.frame[color];
      dividerPrice = al.frame[color];
      if (product === "alDoor") {
        wingPrice = al.doorWing[color];
        lockPrice = hardware.alDoor;
        if (input.threshold === "open") {
          // Без праг: рамката и крилото са без долна част, а отдолу има табла.
          frameLength = width + 2 * height;
          wingsLength = 0;
          for (const { ww, wh, wc } of validWings) {
            wingsLength += (ww + 2 * wh) * wc;
            kickPlate += ww * wc * al.doorKickPlate[color];
          }
        }
      } else {
        wingPrice = al.frame[color];
        lockPrice = hardware.alWindow;
        for (const { wd } of wings) tiltCost += wd * hardware.alWindowTilt;
      }
    }

    unitTotal =
      frameLength * framePrice +
      wingsLength * wingPrice +
      kickPlate +
      dividerLength * dividerPrice +
      (paneArea * glassUnit + irregular) +
      installCost +
      demolitionCost +
      disposalCost +
      finalArea * work.perSqm +
      dividerCount * work.perDivider +
      totalWingCount * lockPrice +
      tiltCost +
      sillCost +
      adapterCost;
  }

  const productTotal = unitTotal * frameCount;

  // Изделия „на готово“
  const netsGross = beforeAdvance(prices, netsCost(prices, fixes, input));
  let blindsGross = 0;
  if (input.blinds !== "none") {
    const perWing =
      product === "alSlidingDouble" || singleRail || (fixes.tripleRailBlindsPerWing && product === "alSlidingTriple");
    let count = (perWing ? totalWingCount + dividerCount : dividerCount + 1) * frameCount;
    if (count <= 0) count = frameCount;
    const blindsArea =
      singleRail && fixes.singleRailBlindsByWings
        ? averagedGlassArea(
            prices.minGlassArea,
            wingsArea - 0.04 * dividerLength - 0.058 * wingsPerimeter,
            Math.max(1, totalWingCount + dividerCount),
          )
        : paneArea;
    blindsGross = beforeAdvance(
      prices,
      blindsArea * frameCount * prices.blinds[input.blinds] + count * netInstall(prices, fixes, input),
    );
  }
  const { wcGross, trimGross } = doorExtras(prices, input, frameCount);
  const anglesGross = input.angles > 0 ? beforeAdvance(prices, work.perAngle * input.angles * frameCount) : 0;

  const gross = productTotal + netsGross + blindsGross + wcGross + trimGross + anglesGross;
  if (!(gross > 0)) return null;

  // Разбивка по пера: всяко перо е крайна цена при 100% аванс, закръглена до евро.
  const factor = (1 - prices.advance.at50 / 100) * (1 - prices.advance.at100 / 100);
  const final = (amount: number) => (amount > 0 ? Math.round(amount * factor) : 0);
  const installShown = input.install ? installRate * workArea * frameCount : 0;
  const demolitionShown = demolitionPerSqm(prices, input) * workArea * frameCount;
  const disposalShown = disposalPerSqm(prices, input) * workArea * frameCount;
  const irregularShown = irregularGlass(prices, input, glassUnit, frameCount);
  const sillShown = (key: SillKey) => sillLineCost(prices, input, key, sillLength(input, key, width)) * frameCount;
  const adapterShown = (key: AdapterKey) => adapterLineCost(prices, input, key) * frameCount;

  const breakdown: Breakdown = {
    dograma:
      final(
        productTotal -
          sillCost * frameCount -
          adapterCost * frameCount -
          installShown -
          demolitionShown -
          disposalShown,
      ) - final(irregularShown),
    internalSill: final(sillShown("internal")),
    externalSill: final(sillShown("external")),
    canopy: final(sillShown("canopy")),
    straightAdapter: final(adapterShown("straight")),
    freeAdapter: final(adapterShown("free")),
    install: final(installShown),
    demolition: final(demolitionShown),
    disposal: final(disposalShown),
    nets: final(netsGross),
    blinds: final(blindsGross),
    wcCylinder: final(wcGross),
    doorTrim: final(trimGross),
    irregular: final(irregularShown) + final(anglesGross),
  };

  return { ...withAdvance(prices, gross), breakdown };
}

/** Обков на едно крило на PVC прозорец според размера му (в метри). */
function pvcWindowLock(prices: DogramaPrices, width: number, height: number): number {
  const h = prices.hardware.pvcWindow;
  return height <= 1.7 ? (width <= 0.9 ? h.small : h.wide) : width <= 0.9 ? h.tall : h.wideTall;
}
function pvcTilt(prices: DogramaPrices, width: number): number {
  return width <= 0.9 ? prices.hardware.pvcTilt.narrow : prices.hardware.pvcTilt.wide;
}

/** WC патрон и перваз – само при алуминиева врата. */
function doorExtras(prices: DogramaPrices, input: DogramaInput, count: number) {
  const isAlDoor = input.product === "alDoor";
  return {
    wcGross: isAlDoor && input.cylinder === "wc" ? beforeAdvance(prices, prices.hardware.wcCylinder * count) : 0,
    trimGross:
      isAlDoor && input.doorTrim !== "none"
        ? beforeAdvance(prices, prices.doorTrim[input.doorTrim][input.color] * count)
        : 0,
  };
}

/** Само крило и делители, без рамка. Тук комарници, щори, ъгли и шнапер не се смятат. */
function calcWithoutFrame(prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput): DogramaResult | null {
  const { product, color } = input;
  const { profiles, hardware, work } = prices;
  const al = profiles.aluminium;

  const wings = input.wings
    .map((w) => ({ ww: m(w.width), wh: m(w.height), wc: w.count || 0, wd: w.tilt || 0 }))
    .filter((w) => w.ww > 0 && w.wh > 0 && w.wc > 0);
  const wingsArea = wings.reduce((sum, w) => sum + w.ww * w.wh * w.wc, 0);

  const wingPrice = {
    vivaplast: profiles.vivaplast.frame,
    aluplast: profiles.aluplast.frame,
    vivaplastDoor: profiles.vivaplast.doorWing,
    aluplastDoor: profiles.aluplast.doorWing,
    alDoor: al.doorWing,
    alWindow: al.frame,
    alSlidingSingle: al.slidingWing,
    alSlidingDouble: al.slidingWing,
    alSlidingTriple: al.slidingWing,
  }[product][color];
  const dividerPrice = {
    vivaplast: profiles.vivaplast.frame,
    aluplast: profiles.aluplast.frame,
    vivaplastDoor: profiles.vivaplast.frame,
    aluplastDoor: profiles.aluplast.frame,
    alDoor: al.frame,
    alWindow: al.frame,
    alSlidingSingle: al.slidingWing,
    alSlidingDouble: al.slidingWing,
    alSlidingTriple: al.slidingWing,
  }[product][color];
  const lockPrice = {
    vivaplast: 0,
    aluplast: 0,
    vivaplastDoor: hardware.pvcDoor,
    aluplastDoor: hardware.pvcDoor,
    alDoor: hardware.alDoor,
    alWindow: hardware.alWindow,
    alSlidingSingle: hardware.alSliding,
    alSlidingDouble: hardware.alSliding,
    alSlidingTriple: fixes.chargeWingOnlyHardware ? hardware.alSliding : 0,
  }[product];

  let wingsCost = 0;
  let lockCost = 0;
  let wingsPerimeter = 0;
  for (const { ww, wh, wc, wd } of wings) {
    wingsCost += 2 * (ww + wh) * wc * wingPrice;
    lockCost += wc * lockPrice;
    if (isPvcWindow(product) && fixes.chargeWingOnlyHardware) {
      lockCost += wc * pvcWindowLock(prices, ww, wh) + wd * pvcTilt(prices, ww);
    }
    wingsPerimeter += 2 * (ww + wh) * wc;
  }
  let dividerLength = 0;
  let dividerCount = 0;
  for (const d of input.dividers) {
    dividerLength += m(d.length) * (d.count || 0);
    dividerCount += d.count || 0;
  }

  let wingsOnly = 0;
  if (wingsArea > 0) {
    const chargedArea = wingsArea < prices.minFrameArea ? prices.minFrameArea : wingsArea;
    const glassUnit = blendedGlassPrice(prices, input);
    const glass =
      averagedGlassArea(
        prices.minGlassArea,
        wingsArea - 0.058 * wingsPerimeter - 0.04 * dividerLength,
        dividerCount + 1,
      ) *
        glassUnit +
      irregularGlass(prices, input, glassUnit, 1);
    wingsOnly =
      glass +
      installPerSqm(prices, fixes, input) * chargedArea +
      demolitionPerSqm(prices, input) * chargedArea +
      disposalPerSqm(prices, input) * chargedArea +
      chargedArea * work.perSqm;
  }
  let tiltCost = 0;
  if (product === "alWindow") for (const w of input.wings) tiltCost += (w.tilt || 0) * hardware.alWindowTilt;

  let sills = 0;
  for (const key of SILL_KEYS) sills += sillLineCost(prices, input, key, m(input.sills[key]?.length ?? 0));

  if (wingsArea === 0 && sills === 0 && adaptersCost(prices, input) === 0) return null;
  const { wcGross, trimGross } = doorExtras(prices, input, fixes.chargeWingOnlyHardware ? 1 : 0);

  const gross =
    wingsCost +
    dividerLength * dividerPrice +
    dividerCount * work.perDivider +
    wingsOnly +
    lockCost +
    tiltCost +
    sills +
    adaptersCost(prices, input) +
    wcGross +
    trimGross;
  if (!(gross > 0)) return null;
  return { ...withAdvance(prices, gross), breakdown: null };
}

function blendedGlassPrice(prices: DogramaPrices, input: DogramaInput): number {
  const first = Math.min(100, Math.max(0, input.glassPercent || 100));
  const second = 100 - first;
  let price = glassPrice(prices, input.glass, input.color) * (first / 100);
  if (second > 0) price += glassPrice(prices, input.glass2, input.color) * (second / 100);
  if (input.argon) price += prices.glassExtras.argon;
  if (input.pvcSpacer) price += prices.glassExtras.pvcSpacer;
  return price;
}

function irregularGlass(prices: DogramaPrices, input: DogramaInput, glassUnit: number, times: number): number {
  if (!(input.angles > 0) || glassUnit <= 0) return 0;
  return prices.glassExtras.irregularShape * (input.irregularPanes || 1) * times;
}

function installPerSqm(prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput): number {
  let rate = input.install ? prices.install.perSqm : 0;
  if (input.install || !fixes.noTripleInstallWithoutInstall) {
    rate += prices.install.tripleGlassPerSqm * tripleShare(prices, fixes, input);
  }
  return rate;
}
/** Каква част от стъклата е троен стъклопакет, от 0 до 1. */
function tripleShare(prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput): number {
  const first = isTripleGlass(prices, input.glass) ? 1 : 0;
  if (!fixes.tripleInstallByShare || input.glassPercent >= 100) return first;
  const second = isTripleGlass(prices, input.glass2) ? 1 : 0;
  return (first * input.glassPercent + second * (100 - input.glassPercent)) / 100;
}
/** Демонтаж и извозване има само заедно с монтаж. */
function demolitionPerSqm(prices: DogramaPrices, input: DogramaInput): number {
  return input.install ? prices.demolition[input.demolition] : 0;
}
function disposalPerSqm(prices: DogramaPrices, input: DogramaInput): number {
  return input.install && input.disposal ? prices.disposalPerSqm : 0;
}

export type SillKey = "internal" | "external" | "canopy";
export const SILL_KEYS: SillKey[] = ["internal", "external", "canopy"];
type AdapterKey = "straight" | "free";

function sillLength(input: DogramaInput, key: SillKey, frameWidth: number): number {
  const sill = input.sills[key];
  return sill ? Math.max(0, frameWidth + m(sill.offset)) : 0;
}

function sillLineCost(
  prices: DogramaPrices,
  input: { color: DogramaColor; install: boolean; sills: Record<SillKey, { id: string } | null> },
  key: SillKey,
  length: number,
): number {
  const sill = input.sills[key];
  const option = sill && prices.sills[key].find((s) => s.id === sill.id);
  if (!option || !(length > 0)) return 0;
  return option[input.color] * length + (input.install ? prices.install.sillPerMeter * length : 0);
}

function sillsForWidth(prices: DogramaPrices, input: DogramaInput, frameWidth: number): number {
  let total = 0;
  for (const key of SILL_KEYS) total += sillLineCost(prices, input, key, sillLength(input, key, frameWidth));
  return total;
}

function adapterLineCost(prices: DogramaPrices, input: DogramaInput, key: AdapterKey): number {
  const adapter = input.adapters[key];
  if (!adapter || !(adapter.length > 0)) return 0;
  const length = m(adapter.length) * (adapter.count || 1);
  const perMeter = prices.adapters[isPvc(input.product) ? "pvc" : "aluminium"][key][input.color];
  return perMeter * length + (input.install ? prices.install.sillPerMeter * length : 0);
}

function adaptersCost(prices: DogramaPrices, input: DogramaInput): number {
  return adapterLineCost(prices, input, "straight") + adapterLineCost(prices, input, "free");
}

function netsCost(prices: DogramaPrices, fixes: DogramaFixes, input: DogramaInput): number {
  let total = 0;
  let pieces = 0;
  for (const wing of input.wings) {
    const net = wing.net;
    if (!net || !(net.count > 0) || !(wing.width > 0) || !(wing.height > 0)) continue;
    const unit = netUnitPrice(prices, net, input.color, wing.width, wing.height);
    if (unit === null) continue;
    const count = net.count * input.frameCount;
    total += unit * count;
    pieces += count;
  }
  return total + pieces * netInstall(prices, fixes, input);
}

// ── Добавки без дограма ──────────────────────────────────────────────────────

export type SizeRow = { width: number; height: number; count: number };
export type ExtraAdapterType = "pvcStraight" | "pvcFree" | "aluminiumStraight" | "aluminiumFree";

/** Добавки, които може да останат без монтаж, докато другите са с монтаж. */
export type NotInstalled = SillKey | "glass";

export type ExtrasInput = {
  color: DogramaColor;
  install: boolean;
  /** Кои добавки не монтираме, макар че `install` е избрано (INSTALL_LIMITS в src/content/site.ts). */
  notInstalled?: NotInstalled[];
  sills: Record<SillKey, { id: string; length: number } | null>;
  adapter: { type: ExtraAdapterType; length: number; count: number } | null;
  net: (NetInput & { width: number; height: number }) | null;
  blinds: { rows: SizeRow[] } | null;
  glass: { id: GlassId; argon: boolean; pvcSpacer: boolean; floor: number; rows: SizeRow[] } | null;
};

export type ExtrasResult = PriceResult & {
  /** Каква част от крайната цена при 100% аванс е монтаж. */
  install100: number;
};

const isRow = (r: SizeRow) => r.width > 0 && r.height > 0 && r.count > 0;

/** Площ за плащане: всяка бройка се смята поне за най-малката площ. */
export function chargedArea(prices: DogramaPrices, rows: SizeRow[]): number {
  let area = 0;
  for (const r of rows) if (isRow(r)) area += Math.max(m(r.width) * m(r.height), prices.minGlassArea) * r.count;
  return area;
}

export function calcExtras(prices: DogramaPrices, fixes: DogramaFixes, input: ExtrasInput): ExtrasResult | null {
  const { color, install } = input;
  const installs = (part: NotInstalled) => install && !input.notInstalled?.includes(part);
  let standard = 0;
  let standardInstall = 0;
  /** „На готово“: клиентът плаща точно толкова при 100% аванс. */
  let net = 0;
  let netInstall = 0;

  for (const key of SILL_KEYS) {
    const length = m(input.sills[key]?.length ?? 0);
    const cost = sillLineCost(prices, { ...input, install: installs(key) }, key, length);
    standard += cost;
    if (cost > 0 && installs(key)) standardInstall += prices.install.sillPerMeter * length;
  }

  if (input.adapter && input.adapter.length > 0) {
    const { type, count } = input.adapter;
    const group = prices.adapters[type.startsWith("pvc") ? "pvc" : "aluminium"];
    const perMeter = (type.endsWith("Free") ? group.free : group.straight)[color];
    const length = m(input.adapter.length) * (count || 1);
    const installCost = install ? prices.install.sillPerMeter * length : 0;
    standard += perMeter * length + installCost;
    standardInstall += installCost;
  }

  if (input.net && input.net.width > 0 && input.net.height > 0) {
    const unit = netUnitPrice(prices, input.net, color, input.net.width, input.net.height);
    if (unit !== null) {
      const count = input.net.count || 1;
      const installUnit = install ? prices.install.netOrBlind : 0;
      net += (unit + installUnit) * count;
      netInstall += installUnit * count;
    }
  }

  if (input.blinds) {
    const area = chargedArea(prices, input.blinds.rows);
    if (area > 0) {
      const pieces = input.blinds.rows.filter(isRow).reduce((sum, r) => sum + r.count, 0);
      const installCost = install ? prices.install.netOrBlind * pieces : 0;
      net += area * prices.blinds[color] + installCost;
      netInstall += installCost;
    }
  }

  if (input.glass) {
    const { id, floor, rows } = input.glass;
    const area = chargedArea(prices, rows);
    let unit = glassPrice(prices, id, color);
    if (input.glass.argon) unit += prices.glassExtras.argon;
    if (input.glass.pvcSpacer) unit += prices.glassExtras.pvcSpacer;
    if (area > 0 && unit > 0) standard += area * unit;
    if (installs("glass")) {
      let service = 0;
      for (const r of rows) {
        if (!isRow(r)) continue;
        service += (m(r.width) * m(r.height) <= 1.5 ? prices.install.glassSmall : prices.install.glassLarge) * r.count;
      }
      if (floor > 1) {
        service +=
          area *
          (isTripleGlass(prices, id) ? prices.install.liftTriple : prices.install.liftDouble) *
          (fixes.liftByFloorNumber ? floor : floor - 1);
      }
      net += service;
      netInstall += service;
    }
  }

  if (standard + net === 0) return null;
  const gross = standard + (net > 0 ? beforeAdvance(prices, net) : 0);
  const factor = (1 - prices.advance.at50 / 100) * (1 - prices.advance.at100 / 100);
  return {
    ...withAdvance(prices, gross),
    install100: Math.round(standardInstall * factor) + Math.round(netInstall),
  };
}

// ── Оферта ───────────────────────────────────────────────────────────────────

/**
 * free – безплатно в София (само при дограма с монтаж); none – клиентът си взема поръчката;
 * sizes – само вземане на размери в София; delivery – само доставка в София; measure – вземане на размери и доставка в София;
 * outside – извън София.
 */
export type TransportPlace = "free" | "none" | "sizes" | "delivery" | "measure" | "outside";
export type TransportInput = { place: TransportPlace; city: string; km: number; trips: number };

/** Сумата за транспорт преди процентите за аванс. */
export function transportGross(prices: DogramaPrices, t: TransportInput): number {
  if (t.place === "delivery") return prices.transport.sofiaDelivery * t.trips;
  if (t.place === "sizes" || t.place === "measure") return prices.transport.sofiaMeasureAndDelivery * t.trips;
  if (t.place === "outside") return (t.km || 0) * prices.transport.perKm * t.trips;
  return 0;
}

export type OfferTotals = { price50: number; price100: number; transport100: number };

/** Общата сума, под която закръгляме до 1 €, а не до 10 €. */
export const SMALL_OFFER = 100;

/** Крайните суми на офертата се закръглят до 10 €, а при малка поръчка – до 1 €. */
export function calcOfferTotals(
  prices: DogramaPrices,
  fixes: DogramaFixes,
  items: { grossRounded: number }[],
  transport: TransportInput,
): OfferTotals {
  const { at50, at100 } = prices.advance;
  const transportSum = transportGross(prices, transport);
  const total = items.reduce((sum, item) => sum + item.grossRounded, 0) + Math.round(transportSum);
  const transport100 = Math.round(transportSum * (1 - at50 / 100) * (1 - at100 / 100));
  if (fixes.smallOfferToOneEuro && total < SMALL_OFFER) {
    return {
      price50: Math.round(total * (1 - at50 / 100)),
      price100: Math.round(total * (1 - at50 / 100) * (1 - at100 / 100)),
      transport100,
    };
  }
  const price100 = Math.round((total * (1 - at50 / 100) * (1 - at100 / 100)) / 10) * 10;
  const price50 = Math.round(price100 / (1 - at100 / 100) / 10) * 10;
  return { price50, price100, transport100 };
}
