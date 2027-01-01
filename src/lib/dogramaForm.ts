/**
 * Какво е въвел клиентът в калкулатора и как то става вход за сметките.
 * Числата се пазят като текст, за да може полето да е празно, докато се пише.
 */
import { BIG_WING_NOTE, USUAL_WINGS } from "@/content/dogramaLimits";
import { DOGRAMA_FIXES } from "@/content/dogramaFixes";
import { DOGRAMA_PRICES, type DogramaColor, type DogramaPrices, type NetType } from "@/content/dogramaPrices";
import {
  allowedNets,
  allowsTilt,
  calcExtras,
  GLASS_NONE,
  isDoor,
  isInsulatingGlass,
  isPvc,
  isPvcWindow,
  isSliding,
  netBasePrice,
  NETS_WITH_FRAME_40,
  netRange,
  type Demolition,
  type DividerInput,
  type DogramaInput,
  type ExtraAdapterType,
  type ExtrasInput,
  type GlassId,
  type NetInput,
  type NotInstalled,
  type ProductId,
  type SillKey,
  type SizeRow,
  type WingInput,
} from "@/lib/dogramaCalc";

export const MAX_FRAME_MM = 6000;
/** Под толкова милиметра размерът почти сигурно е въведен в сантиметри. */
const TOO_SMALL_MM = 200;
const SUSPICIOUS_MM = 350;
export const MAX_WING_KINDS = 5;
export const MAX_DIVIDER_KINDS = 6;
export const MAX_SIZE_ROWS = 5;
export const MAX_FLOOR = 24;
/** Над толкова бройки или милиметри числото почти сигурно е сгрешено при писане. */
export const MAX_COUNT = 1000;
const MAX_LENGTH_MM = 100_000;
const MAX_SILL_OFFSET_MM = 2000;

export type Pane = "fixed" | "open";
export type { SillKey };

export type NetForm = { type: NetType | ""; count: string; springHinges: boolean; frame25: boolean; frame40: boolean };
export type WingForm = { width: string; height: string; count: string; tilt: string; net: NetForm };
export type DividerForm = { length: string; count: string };
export type AdapterForm = { length: string; count: string };

export type WindowForm = {
  product: ProductId;
  color: DogramaColor;
  threshold: "open" | "closed";
  cylinder: "key" | "wc";
  doorTrim: "none" | "28" | "50";
  frameProfile: "high" | "low";
  width: string;
  height: string;
  count: string;
  /** Готово разделяне: размерите на крилата се смятат сами. */
  panes: Pane[];
  /** Ширина на отварящото се крило; празно = поравно. */
  wingWidth: string;
  tilt: string;
  /** Клиентът сам въвежда крилата и делителите. */
  manual: boolean;
  /** Само крило, без рамка. */
  withoutFrame: boolean;
  /** При готово разделяне се ползва само комарникът на първото. */
  wings: WingForm[];
  dividers: DividerForm[];
  glass: GlassId;
  twoGlasses: boolean;
  glassPercent: string;
  glass2: GlassId;
  argon: boolean;
  pvcSpacer: boolean;
  snappers: string;
  angles: string;
  irregularPanes: string;
  blinds: "none" | DogramaColor;
  sills: Record<SillKey, { id: string; offset: string }>;
  adapters: { straight: AdapterForm; free: AdapterForm };
  install: boolean;
  demolition: Demolition;
  disposal: boolean;
  notes: string;
};

export type SizeRowForm = { width: string; height: string; count: string };
export type ExtrasForm = {
  color: DogramaColor;
  install: boolean;
  /** Дограмата, за която са добавките, е монтирана от нас. Само тогава сменяме стъкла и монтираме первази. */
  ourFrames: boolean;
  sillsOn: boolean;
  sills: Record<SillKey, { id: string; length: string }>;
  adapterOn: boolean;
  adapter: { type: ExtraAdapterType; length: string; count: string };
  netOn: boolean;
  net: NetForm & { width: string; height: string };
  blindsOn: boolean;
  blinds: SizeRowForm[];
  glassOn: boolean;
  glass: { id: GlassId; argon: boolean; pvcSpacer: boolean; floor: string; rows: SizeRowForm[] };
  notes: string;
};

export const emptyNet = (): NetForm => ({ type: "", count: "", springHinges: false, frame25: false, frame40: false });
export const emptyWing = (): WingForm => ({ width: "", height: "", count: "1", tilt: "0", net: emptyNet() });
export const emptyRow = (): SizeRowForm => ({ width: "", height: "", count: "1" });

export function emptyWindow(): WindowForm {
  return {
    product: "vivaplast",
    color: "white",
    threshold: "open",
    cylinder: "key",
    doorTrim: "none",
    frameProfile: "high",
    width: "",
    height: "",
    count: "1",
    panes: ["open", "fixed"],
    wingWidth: "",
    tilt: "0",
    manual: false,
    withoutFrame: false,
    wings: [emptyWing()],
    dividers: [],
    glass: "bw-bw-24",
    twoGlasses: false,
    glassPercent: "50",
    glass2: "panel",
    argon: false,
    pvcSpacer: false,
    snappers: "0",
    angles: "0",
    irregularPanes: "1",
    blinds: "none",
    sills: {
      internal: { id: "", offset: "" },
      external: { id: "", offset: "" },
      canopy: { id: "", offset: "" },
    },
    adapters: { straight: { length: "", count: "1" }, free: { length: "", count: "1" } },
    install: true,
    demolition: "wood",
    disposal: false,
    notes: "",
  };
}

export function emptyExtras(): ExtrasForm {
  return {
    color: "white",
    install: true,
    ourFrames: false,
    sillsOn: false,
    sills: { internal: { id: "", length: "" }, external: { id: "", length: "" }, canopy: { id: "", length: "" } },
    adapterOn: false,
    adapter: { type: "pvcStraight", length: "", count: "1" },
    netOn: false,
    net: { ...emptyNet(), type: "static", count: "1", width: "", height: "" },
    blindsOn: false,
    blinds: [emptyRow()],
    glassOn: false,
    glass: { id: "bw-bw-24", argon: false, pvcSpacer: false, floor: "1", rows: [emptyRow()] },
    notes: "",
  };
}

const clean = (value: string) => value.replace(/\s/g, "").replace(",", ".").replace(/^[–−]/, "-");
/** Само цифри с десетична запетая или точка – без „1e3“ и „0x7D0“, които JavaScript също приема за числа. */
const DECIMAL = /^-?(\d+\.?\d*|\.\d+)$/;

/** За отстояния: може и с минус. Празно или неразбираемо → 0. */
function signed(value: string): number {
  const text = clean(value);
  return DECIMAL.test(text) ? Number(text) : 0;
}
/** „1 200“, „1200,5“ → число. Празно, неразбираемо или отрицателно → 0. */
export const num = (value: string): number => Math.max(0, signed(value));
const whole = (value: string) => Math.floor(num(value));

// ── Разделяне на прозореца ───────────────────────────────────────────────────

export type Layout = { panes: Pane[]; label: string };

export function layoutsFor(product: ProductId): Layout[] {
  const O: Pane = "open";
  const F: Pane = "fixed";
  if (product === "alSlidingSingle") {
    return [
      { panes: [O], label: "Едно плъзгащо крило" },
      { panes: [O, O], label: "Две плъзгащи крила" },
    ];
  }
  if (product === "alSlidingDouble") {
    return [
      { panes: [O, O], label: "Две плъзгащи крила" },
      { panes: [O, O, O, O], label: "Четири плъзгащи крила" },
    ];
  }
  if (product === "alSlidingTriple") {
    return [
      { panes: [O, O, O], label: "Три плъзгащи крила" },
      { panes: [O, O, O, O, O, O], label: "Шест плъзгащи крила" },
    ];
  }
  if (isDoor(product)) {
    return [
      { panes: [O], label: "Една врата" },
      { panes: [O, F], label: "Врата и неподвижна част" },
      { panes: [O, O], label: "Двукрила врата" },
    ];
  }
  return [
    { panes: [F], label: "Не се отваря" },
    { panes: [O], label: "Едно крило" },
    { panes: [O, F], label: "Две части, едната се отваря" },
    { panes: [O, O], label: "Две части, и двете се отварят" },
    { panes: [F, O, F], label: "Три части, средната се отваря" },
    { panes: [O, F, O], label: "Три части, крайните се отварят" },
    { panes: [F, O, O, F], label: "Четири части, средните се отварят" },
  ];
}

export const samePanes = (a: Pane[], b: Pane[]) => a.join() === b.join();

/** Видими ширини на профилите от формулата за стъклото (мм): рамка 38, делител 40. */
const FRAME_MM = 38;
const DIVIDER_MM = 40;

export type LayoutSizes = {
  /** Ширина на всяка част отляво надясно. */
  paneWidths: number[];
  paneHeight: number;
  wingWidth: number;
  wingHeight: number;
  wingCount: number;
  dividers: DividerInput[];
};

/** Приблизителни размери на крилата и делителите при готово разделяне. */
export function layoutSizes(form: Pick<WindowForm, "product" | "threshold" | "panes" | "wingWidth" | "width" | "height">): LayoutSizes | null {
  const { product, panes } = form;
  const width = num(form.width);
  const height = num(form.height);
  if (!width || !height) return null;
  const wingCount = panes.filter((p) => p === "open").length;

  if (product === "alSlidingSingle") {
    // Крилото е колкото отвора, а релсата е двойно по-широка, за да може да се отвори.
    const wingWidth = Math.round(width / 2 / wingCount);
    return {
      paneWidths: panes.map(() => wingWidth),
      paneHeight: height,
      wingWidth,
      wingHeight: height,
      wingCount,
      dividers: [],
    };
  }

  // Между две крила на врата и при плъзгане няма неподвижен делител.
  const dividerCount = isSliding(product)
    ? 0
    : panes.slice(1).filter((p, i) => !(isDoor(product) && p === "open" && panes[i] === "open")).length;
  const innerWidth = width - 2 * FRAME_MM - dividerCount * DIVIDER_MM;
  const innerHeight = height - (product === "alDoor" && form.threshold === "open" ? 1 : 2) * FRAME_MM;
  const fixedCount = panes.length - wingCount;
  const custom = fixedCount > 0 && wingCount > 0 ? num(form.wingWidth) : 0;
  const wingWidth = Math.round(custom || innerWidth / panes.length);
  const fixedWidth = fixedCount > 0 ? Math.round((innerWidth - wingWidth * wingCount) / fixedCount) : 0;
  return {
    paneWidths: panes.map((p) => (p === "open" ? wingWidth : fixedWidth)),
    paneHeight: innerHeight,
    wingWidth: wingCount ? wingWidth : 0,
    wingHeight: wingCount ? innerHeight : 0,
    wingCount,
    dividers: dividerCount ? [{ length: innerHeight, count: dividerCount }] : [],
  };
}

/** Има ли поне един стъклопакет сред избраните пълнежи. Само тогава има аргон и PVC дистанционер. */
export const hasInsulatingGlass = (form: Pick<WindowForm, "glass" | "twoGlasses" | "glass2">) =>
  isInsulatingGlass(DOGRAMA_PRICES, form.glass) || (form.twoGlasses && isInsulatingGlass(DOGRAMA_PRICES, form.glass2));

/** Сменя пълнежа. Ако вече няма стъклопакет, маха и отметките за аргон и дистанционер. */
export function withGlass(form: WindowForm, patch: Partial<Pick<WindowForm, "glass" | "twoGlasses" | "glass2">>): WindowForm {
  const next = { ...form, ...patch };
  return hasInsulatingGlass(next) ? next : { ...next, argon: false, pvcSpacer: false };
}
/** Същото за „Само добавки“. */
export function withExtrasGlass(form: ExtrasForm, id: GlassId): ExtrasForm {
  const glass = { ...form.glass, id };
  return { ...form, glass: isInsulatingGlass(DOGRAMA_PRICES, id) ? glass : { ...glass, argon: false, pvcSpacer: false } };
}

export const hasFrame = (form: WindowForm) => !form.withoutFrame;
/** Въвежда ли клиентът крилата сам. */
export const isManual = (form: WindowForm) => form.manual || form.withoutFrame;

/** При смяна на вида маха избора, който не важи за новото изделие. */
export function withProduct(form: WindowForm, product: ProductId): WindowForm {
  const layouts = layoutsFor(product);
  const keep = layouts.some((l) => samePanes(l.panes, form.panes));
  const nets = allowedNets(product);
  return {
    ...form,
    product,
    panes: keep ? form.panes : (layouts.find((l) => samePanes(l.panes, ["open", "fixed"])) ?? layouts[0]).panes,
    wingWidth: keep ? form.wingWidth : "",
    tilt: allowsTilt(product) ? form.tilt : "0",
    snappers: isPvcWindow(product) ? form.snappers : "0",
    wings: form.wings.map((w) => ({
      ...w,
      tilt: allowsTilt(product) ? w.tilt : "0",
      net: w.net.type && !nets.includes(w.net.type) ? emptyNet() : w.net,
    })),
  };
}

/**
 * Избира готово разделяне. Първото крило винаги остава, защото в него се пази комарникът:
 * при ръчно въвеждане клиентът може да е махнал всички крила.
 */
export function toLayout(form: WindowForm, panes: Pane[]): WindowForm {
  return { ...form, panes, manual: false, wingWidth: "", tilt: "0", wings: form.wings.length ? form.wings : [emptyWing()] };
}

/** Преминава към ръчно въвеждане, като попълва вече сметнатите размери. */
export function toManual(form: WindowForm): WindowForm {
  const sizes = layoutSizes(form);
  if (!sizes) return { ...form, manual: true };
  return {
    ...form,
    manual: true,
    wings: sizes.wingCount
      ? [
          {
            ...(form.wings[0] ?? emptyWing()),
            width: String(sizes.wingWidth),
            height: String(sizes.wingHeight),
            count: String(sizes.wingCount),
            tilt: form.tilt,
          },
        ]
      : [],
    dividers: sizes.dividers.map((d) => ({ length: String(d.length), count: String(d.count) })),
  };
}

/** „Само крило, без рамка“. Размери, които клиентът вече е въвел сам, остават. */
export function toWithoutFrame(form: WindowForm): WindowForm {
  const manual = form.manual ? form : toManual(form);
  return { ...manual, withoutFrame: true, wings: manual.wings.length ? manual.wings : [emptyWing()] };
}

/**
 * При едно крило полето за брой комарници се скрива. Грешно число в него би спряло цената или би махнало
 * комарника, без да се вижда защо – затова се връща към празно, тоест по един за крило.
 */
export function withValidNetCounts(form: WindowForm): WindowForm {
  const hidden = effectiveWings(form).map((w) => w.count === 1 && w.net.type !== "" && w.net.count.trim() !== "" && w.net.count.trim() !== "1");
  if (!hidden.includes(true)) return form;
  return { ...form, wings: form.wings.map((w, i) => (hidden[i] ? { ...w, net: { ...w.net, count: "" } } : w)) };
}

export function effectiveWings(form: WindowForm): { width: number; height: number; count: number; tilt: number; net: NetForm }[] {
  if (isManual(form)) {
    return form.wings.map((w) => ({
      width: num(w.width),
      height: num(w.height),
      count: whole(w.count),
      tilt: allowsTilt(form.product) ? Math.min(whole(w.tilt), whole(w.count)) : 0,
      net: w.net,
    }));
  }
  const s = layoutSizes(form);
  if (!s || !s.wingCount) return [];
  return [
    {
      width: s.wingWidth,
      height: s.wingHeight,
      count: s.wingCount,
      tilt: allowsTilt(form.product) ? Math.min(whole(form.tilt), s.wingCount) : 0,
      net: form.wings[0]?.net ?? emptyNet(),
    },
  ];
}

/** Има ли крило, което не се побира в нито едно от най-големите крила в готовите примери. */
export function hasBigWing(form: WindowForm): boolean {
  const usual = USUAL_WINGS[isPvc(form.product) ? "pvc" : "aluminium"];
  return effectiveWings(form).some(
    (w) => w.width && w.height && w.count && !usual.some((u) => w.width <= u.width && w.height <= u.height),
  );
}

export function effectiveDividers(form: WindowForm): DividerInput[] {
  if (isManual(form)) {
    return form.dividers.map((d) => ({ length: num(d.length), count: whole(d.count) })).filter((d) => d.length && d.count);
  }
  return layoutSizes(form)?.dividers ?? [];
}

/** Празен брой: към дограма – колкото са крилата (`max`), при „Само добавки“ – един. */
function toNet(net: NetForm, product: ProductId | null, max: number | null): NetInput | null {
  if (!net.type || (product && !allowedNets(product).includes(net.type))) return null;
  const asked = net.count.trim() === "" ? (max ?? 1) : whole(net.count);
  const count = max === null ? asked : Math.min(asked, max);
  if (!count) return null;
  return {
    type: net.type,
    count,
    springHinges: net.type === "door" && net.springHinges,
    frame25: net.type === "door" && net.frame25,
    frame40: NETS_WITH_FRAME_40.includes(net.type) && net.frame40,
  };
}

export function windowToInput(form: WindowForm): DogramaInput {
  const framed = hasFrame(form);
  const sill = (key: SillKey) =>
    framed && form.sills[key].id ? { id: form.sills[key].id, offset: signed(form.sills[key].offset), length: 0 } : null;
  const adapter = (a: AdapterForm) =>
    framed && num(a.length) ? { length: num(a.length), count: whole(a.count) || 1 } : null;
  const wings: WingInput[] = effectiveWings(form)
    .filter((w) => w.width && w.height && w.count)
    .map((w) => ({ ...w, net: framed ? toNet(w.net, form.product, w.count) : null }));
  return {
    product: form.product,
    color: form.color,
    threshold: form.threshold,
    cylinder: form.cylinder,
    doorTrim: form.doorTrim,
    frameProfile: form.frameProfile,
    glass: form.glass,
    glassPercent: form.twoGlasses ? Math.min(99, Math.max(1, num(form.glassPercent) || 50)) : 100,
    glass2: form.glass2,
    argon: form.argon && hasInsulatingGlass(form),
    pvcSpacer: form.pvcSpacer && hasInsulatingGlass(form),
    width: framed ? num(form.width) : 0,
    height: framed ? num(form.height) : 0,
    frameCount: framed ? whole(form.count) || 1 : 0,
    dividers: effectiveDividers(form),
    wings,
    snappers: framed && isPvcWindow(form.product) ? whole(form.snappers) : 0,
    angles: framed ? whole(form.angles) : 0,
    irregularPanes: whole(form.irregularPanes) || 1,
    blinds: framed ? form.blinds : "none",
    sills: { internal: sill("internal"), external: sill("external"), canopy: sill("canopy") },
    adapters: { straight: adapter(form.adapters.straight), free: adapter(form.adapters.free) },
    install: form.install,
    demolition: form.install ? form.demolition : "none",
    disposal: form.install && form.disposal,
  };
}

const toRows = (rows: SizeRowForm[]): SizeRow[] =>
  rows
    .map((r) => ({ width: num(r.width), height: num(r.height), count: whole(r.count) }))
    .filter((r) => r.width && r.height && r.count);

/**
 * Какво не монтираме върху вече монтирана дограма (INSTALL_LIMITS в src/content/site.ts):
 * вътрешен перваз и козирка – никога, външен перваз и стъклопакет – ако дограмата не е монтирана от нас.
 */
export const notInstalledParts = (form: Pick<ExtrasForm, "ourFrames">): NotInstalled[] =>
  form.ourFrames ? ["internal", "canopy"] : ["internal", "canopy", "external", "glass"];

export function extrasToInput(form: ExtrasForm): ExtrasInput {
  const sill = (key: SillKey) =>
    form.sillsOn && form.sills[key].id && num(form.sills[key].length)
      ? { id: form.sills[key].id, length: num(form.sills[key].length) }
      : null;
  const net = form.netOn ? toNet(form.net, null, null) : null;
  const input: ExtrasInput = {
    color: form.color,
    install: form.install,
    sills: { internal: sill("internal"), external: sill("external"), canopy: sill("canopy") },
    adapter:
      form.adapterOn && num(form.adapter.length)
        ? { type: form.adapter.type, length: num(form.adapter.length), count: whole(form.adapter.count) || 1 }
        : null,
    net: net && num(form.net.width) && num(form.net.height)
      ? { ...net, width: num(form.net.width), height: num(form.net.height) }
      : null,
    blinds: form.blindsOn && toRows(form.blinds).length ? { rows: toRows(form.blinds) } : null,
    glass:
      form.glassOn && toRows(form.glass.rows).length && form.glass.id !== GLASS_NONE
        ? {
            id: form.glass.id,
            argon: form.glass.argon && isInsulatingGlass(DOGRAMA_PRICES, form.glass.id),
            pvcSpacer: form.glass.pvcSpacer && isInsulatingGlass(DOGRAMA_PRICES, form.glass.id),
            floor: Math.min(MAX_FLOOR, whole(form.glass.floor) || 1),
            rows: toRows(form.glass.rows),
          }
        : null,
  };
  if (!form.install) return input;
  const notInstalled = notInstalledParts(form).filter((part) => (part === "glass" ? input.glass : input.sills[part]));
  // Ако нищо от избраното не се монтира, цялата позиция е без монтаж.
  const parts = [...Object.values(input.sills), input.adapter, input.net, input.blinds, input.glass].filter(Boolean).length;
  return { ...input, notInstalled, install: parts === 0 || notInstalled.length < parts };
}

// ── Проверки ─────────────────────────────────────────────────────────────────

/**
 * error – спира добавянето в офертата; warning – само предупреждава.
 * fix – предложената поправена стойност, когато размерът изглежда в см или м.
 */
export type Issue = { level: "error" | "warning"; text: string; fix?: string };
/** Ключът е името на полето, например "width" или "wings.0.height". */
export type Issues = Record<string, Issue>;

export const hasErrors = (issues: Issues) => Object.values(issues).some((i) => i.level === "error");

/** Проверява дали размерът е в цели милиметри, а не в сантиметри или метри. Празно поле не е грешка. */
export function sizeIssue(value: string, max = Infinity): Issue | null {
  if (value.trim() === "") return null;
  const v = num(value);
  if (!v) return { level: "error", text: "Въведете число в милиметри, например 1200." };
  if (v < SUSPICIOUS_MM) {
    const inMeters = v < 10;
    const fixed = Math.round(v * (inMeters ? 1000 : 10));
    return {
      level: v < TOO_SMALL_MM || !Number.isInteger(v) ? "error" : "warning",
      text: `${value} мм е много малко. Ако сте мерили в ${inMeters ? "метри" : "сантиметри"}, това са ${fixed} мм.`,
      fix: String(fixed),
    };
  }
  if (v > max) return { level: "error", text: `Най-големият размер е ${max} мм.` };
  if (!Number.isInteger(v)) return { level: "error", text: WHOLE_MM, fix: String(Math.round(v)) };
  return null;
}
const WHOLE_MM = "Въведете цели милиметри, без десетична запетая.";

/** Празно поле не е грешка: тогава важи стойността по подразбиране (0 или 1). */
export function countIssue(value: string, min: 0 | 1 = 1, max = MAX_COUNT): Issue | null {
  if (value.trim() === "") return null;
  const n = signed(value);
  if (!DECIMAL.test(clean(value)) || !Number.isInteger(n) || n < min) {
    return { level: "error", text: min ? "Въведете цяло число, поне 1." : "Въведете цяло число: 0, 1, 2…" };
  }
  if (n > max) return { level: "error", text: `Най-много ${max} бр.` };
  return null;
}
/** За размер, който е започнат, но не е довършен: без него това не влиза в цената. */
const notCounted = (text: string): Issue => ({ level: "warning", text });

function offsetIssue(value: string, frameWidth: number): Issue | null {
  const text = clean(value);
  if (text === "" || text === "-") return null;
  if (!DECIMAL.test(text)) return { level: "error", text: "Въведете число в милиметри, например 50 или −50." };
  const offset = signed(value);
  if (!Number.isInteger(offset)) return { level: "error", text: WHOLE_MM, fix: String(Math.round(offset)) };
  if (Math.abs(offset) > MAX_SILL_OFFSET_MM) return { level: "error", text: `Най-много ${MAX_SILL_OFFSET_MM} мм.` };
  if (frameWidth && frameWidth + offset <= 0) return { level: "error", text: `Не може да се скъси с повече от ширината (${frameWidth} мм).` };
  return null;
}

function netIssue(prices: DogramaPrices, type: NetType, width: number, height: number): Issue | null {
  if (!width || !height || netBasePrice(prices, type, width, height) !== null) return null;
  const r = netRange(prices, type);
  return {
    level: "error",
    text: `Този комарник се прави най-много до ${r.maxWidth} × ${r.maxHeight} мм, а крилото е ${Math.round(width)} × ${Math.round(height)} мм. Изберете друг вид или махнете комарника.`,
  };
}

export function windowIssues(prices: DogramaPrices, form: WindowForm): Issues {
  const issues: Issues = {};
  const put = (key: string, issue: Issue | null) => {
    if (issue && !issues[key]) issues[key] = issue;
  };
  const framed = hasFrame(form);
  const width = num(form.width);
  const height = num(form.height);

  if (framed) {
    put("width", sizeIssue(form.width, MAX_FRAME_MM));
    put("height", sizeIssue(form.height, MAX_FRAME_MM));
    put("count", countIssue(form.count));
  }

  if (isManual(form)) {
    let area = 0;
    form.wings.forEach((w, i) => {
      put(`wings.${i}.width`, sizeIssue(w.width, MAX_FRAME_MM));
      put(`wings.${i}.height`, sizeIssue(w.height, MAX_FRAME_MM));
      const ww = num(w.width);
      const wh = num(w.height);
      if (framed && width && ww > width) {
        put(`wings.${i}.width`, { level: "error", text: `Крилото не може да е по-широко от рамката (${width} мм).` });
      }
      if (framed && height && wh > height) {
        put(`wings.${i}.height`, { level: "error", text: `Крилото не може да е по-високо от рамката (${height} мм).` });
      }
      if ((ww && !wh) || (!ww && wh)) {
        put(`wings.${i}.${ww ? "height" : "width"}`, { level: "error", text: "Попълнете и този размер." });
      }
      if (ww && wh && w.count.trim() === "") put(`wings.${i}.count`, { level: "error", text: "Въведете брой." });
      if (!w.width.trim() && !w.height.trim() && (framed ? width && height : form.wings.length > 1)) {
        put(`wings.${i}.width`, notCounted("Без размери това крило не влиза в цената."));
      }
      put(`wings.${i}.count`, countIssue(w.count));
      put(`wings.${i}.tilt`, countIssue(w.tilt, 0));
      if (whole(w.tilt) > whole(w.count)) {
        put(`wings.${i}.tilt`, { level: "error", text: "Не може да са повече от крилата." });
      }
      area += ww * wh * whole(w.count);
    });
    form.dividers.forEach((d, i) => {
      put(`dividers.${i}.length`, sizeIssue(d.length, MAX_FRAME_MM));
      const max = Math.max(width, height);
      if (framed && max && num(d.length) > max) {
        put(`dividers.${i}.length`, { level: "error", text: `Делителят не може да е по-дълъг от рамката (${max} мм).` });
      }
      if (num(d.length) && d.count.trim() === "") put(`dividers.${i}.count`, { level: "error", text: "Въведете брой." });
      if (!d.length.trim()) put(`dividers.${i}.length`, notCounted("Без дължина този делител не влиза в цената."));
      put(`dividers.${i}.count`, countIssue(d.count));
      area += num(d.length) * DIVIDER_MM * whole(d.count);
    });
    if (framed && width && height && !hasErrors(issues)) {
      const sliding = isSliding(form.product);
      if ((sliding || isDoor(form.product)) && !effectiveWings(form).some((w) => w.width && w.height && w.count)) {
        put("layout", {
          level: "error",
          text: sliding ? "Добавете поне едно плъзгащо крило с размери." : "Добавете поне едно крило на вратата с размери.",
        });
      }
      // Плъзгащите крила се застъпват малко, другите – не.
      if (area > width * height * (sliding ? 1.2 : 1)) {
        put("layout", {
          level: "error",
          text: `Крилата и делителите не се побират в рамка ${width} × ${height} мм. Проверете размерите и броя им.`,
        });
      }
    }
  } else {
    const s = layoutSizes(form);
    if (s && !hasErrors(issues)) {
      if (num(form.wingWidth) && Math.min(...s.paneWidths) <= 0) {
        put("wingWidth", { level: "error", text: `Крилото не се побира в рамка с ширина ${width} мм.` });
      } else if (Math.min(...s.paneWidths, s.paneHeight) < SUSPICIOUS_MM && (form.panes.length > 1 || num(form.wingWidth))) {
        const narrowest = Math.min(...s.paneWidths);
        put("layout", {
          level: narrowest <= 0 ? "error" : "warning",
          text:
            narrowest < SUSPICIOUS_MM
              ? `Частите излизат тесни (${Math.max(0, narrowest)} мм). Проверете ширината или изберете по-малко части.`
              : `Частите излизат ниски (${s.paneHeight} мм). Проверете височината.`,
        });
      }
    }
    if (form.wingWidth.trim() !== "") put("wingWidth", sizeIssue(form.wingWidth, MAX_FRAME_MM));
  }

  if (framed) {
    effectiveWings(form).forEach((w, i) => {
      if (w.net.type) {
        put(`net.${i}.count`, countIssue(w.net.count));
        if (w.count && whole(w.net.count) > w.count) {
          put(`net.${i}.count`, { level: "error", text: `Не може да са повече от крилата – те са ${w.count}.` });
        }
      }
      const net = toNet(w.net, form.product, w.count);
      if (net) put(`net.${i}`, netIssue(prices, net.type, w.width, w.height));
    });
    for (const key of ["straight", "free"] as const) {
      put(`adapters.${key}`, sizeIssue(form.adapters[key].length, MAX_LENGTH_MM));
      if (num(form.adapters[key].length)) put(`adapters.${key}.count`, countIssue(form.adapters[key].count));
    }
    for (const key of ["internal", "external", "canopy"] as const) {
      if (form.sills[key].id) put(`sills.${key}`, offsetIssue(form.sills[key].offset, width));
    }
    if (isPvcWindow(form.product)) put("snappers", countIssue(form.snappers, 0));
    put("angles", countIssue(form.angles, 0));
    if (whole(form.angles)) put("irregularPanes", countIssue(form.irregularPanes));
  }
  if (form.twoGlasses) {
    const p = num(form.glassPercent);
    if (p < 1 || p > 99) put("glassPercent", { level: "error", text: "Въведете процент между 1 и 99." });
  }
  if (!hasErrors(issues) && hasBigWing(form)) put("bigWing", { level: "warning", text: BIG_WING_NOTE });
  return issues;
}

export function extrasIssues(prices: DogramaPrices, form: ExtrasForm): Issues {
  const issues: Issues = {};
  const put = (key: string, issue: Issue | null) => {
    if (issue && !issues[key]) issues[key] = issue;
  };
  const missing: Issue = { level: "error", text: "Попълнете и този размер." };
  // Напомняме за празните размери чак когато вече има цена – иначе клиентът тепърва попълва.
  const priced = calcExtras(prices, DOGRAMA_FIXES, extrasToInput(form)) !== null;
  const rows = (prefix: string, list: SizeRowForm[]) =>
    list.forEach((r, i) => {
      put(`${prefix}.${i}.width`, sizeIssue(r.width, MAX_FRAME_MM));
      put(`${prefix}.${i}.height`, sizeIssue(r.height, MAX_FRAME_MM));
      if (num(r.width) && !num(r.height)) put(`${prefix}.${i}.height`, missing);
      if (!num(r.width) && num(r.height)) put(`${prefix}.${i}.width`, missing);
      if (num(r.width) && num(r.height) && r.count.trim() === "") put(`${prefix}.${i}.count`, { level: "error", text: "Въведете брой." });
      if (priced && !r.width.trim() && !r.height.trim()) put(`${prefix}.${i}.width`, notCounted("Без размери това не влиза в цената."));
      put(`${prefix}.${i}.count`, countIssue(r.count));
    });

  if (form.sillsOn) {
    for (const key of ["internal", "external", "canopy"] as const) {
      if (!form.sills[key].id) continue;
      put(`sills.${key}`, sizeIssue(form.sills[key].length, MAX_LENGTH_MM));
      if (priced && !form.sills[key].length.trim()) put(`sills.${key}`, notCounted("Без дължина не влиза в цената."));
    }
  }
  if (form.adapterOn) {
    put("adapter.length", sizeIssue(form.adapter.length, MAX_LENGTH_MM));
    if (priced && !form.adapter.length.trim()) put("adapter.length", notCounted("Без дължина адапторът не влиза в цената."));
    put("adapter.count", countIssue(form.adapter.count));
  }
  if (form.netOn) {
    put("net.width", sizeIssue(form.net.width));
    put("net.height", sizeIssue(form.net.height));
    if (num(form.net.width) && !form.net.height.trim()) put("net.height", missing);
    if (!form.net.width.trim() && num(form.net.height)) put("net.width", missing);
    if (priced && !form.net.width.trim() && !form.net.height.trim()) {
      put("net.width", notCounted("Без размери комарникът не влиза в цената."));
    }
    put("net.count", countIssue(form.net.count));
    if (form.net.type) {
      const width = num(form.net.width);
      const height = num(form.net.height);
      if (width && height && netBasePrice(prices, form.net.type, width, height) === null) {
        const r = netRange(prices, form.net.type);
        put(width > r.maxWidth ? "net.width" : "net.height", {
          level: "error",
          text: `Този комарник се прави най-много до ${r.maxWidth} × ${r.maxHeight} мм.`,
        });
      }
    }
  }
  if (form.blindsOn) rows("blinds", form.blinds);
  if (form.glassOn) rows("glass", form.glass.rows);
  return issues;
}
