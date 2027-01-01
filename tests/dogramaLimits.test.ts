/** Най-големите крила и размери: взети са от готовите примери и таблиците в „Цени“, а не измислени. */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ALUMINUM_DOOR_PRICE_CARDS,
  DOUBLE_SLIDING_PRICE_CARDS,
  FOUR_PANEL_SLIDING_PRICE_CARDS,
  SINGLE_SLIDING_PRICE_CARDS,
} from "@/content/aluminumPricesPageData";
import { BIG_WING_NOTE, USUAL_WINGS, type WingSize } from "@/content/dogramaLimits";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { PVC_DOOR_CARDS, PVC_PRICING_CARDS } from "@/content/pvcPricesPageData";
import { netRange, type ProductId } from "@/lib/dogramaCalc";
import { emptyWindow, emptyWing, hasBigWing, hasErrors, layoutSizes, windowIssues, type Pane, type WindowForm } from "@/lib/dogramaForm";
import { buildOfferDoc, emptyOffer, offerToText, priceWindow } from "@/lib/dogramaOffer";
import { definition } from "@/lib/dogramaOfferPdf";

/** Крилото, което калкулаторът смята за рамка с този размер. */
function wing(product: ProductId, width: number, height: number, panes: Pane[]): WingSize {
  const s = layoutSizes({ product, panes, threshold: "open", wingWidth: "", width: String(width), height: String(height) });
  assert.ok(s);
  return { width: s.wingWidth, height: s.wingHeight };
}

const pvcDoors = PVC_DOOR_CARDS.map((d) => wing("vivaplastDoor", d.widthMm, d.heightMm, ["open"]));
const pvcWindows = PVC_PRICING_CARDS.flatMap(({ diagram: d }): WingSize[] => {
  if (d.shape === "l-shape") {
    const door = wing("vivaplast", d.doorWidthMm, d.heightMm, ["open"]);
    return d.rightNarrowWidthMm ? [door, wing("vivaplast", d.rightNarrowWidthMm, d.transomHeightMm, ["open"])] : [door];
  }
  const panes = d.panels.map((p): Pane => (p.type === "opening" ? "open" : "fixed"));
  // При обединена дясна част фиксираното стъкло е две трети от ширината.
  const parts: Pane[] = d.mergeAfterFirst ? [...panes, "fixed"] : panes;
  return [wing("vivaplast", d.diagramDimWidthMm ?? d.widthMm, d.diagramDimHeightMm ?? d.heightMm, parts)];
});
/** Висока врата, потвърдена от собственика на 01.01.2027. В „Цени“ я няма като пример. */
const tallDoor = wing("vivaplastDoor", 1000, 2100, ["open"]);
const pvcExamples = [...pvcWindows, ...pvcDoors, tallDoor];
const sizes = (cards: { size: string }[]) => cards.map((c) => c.size.split(" x ").map(Number));
const aluminiumExamples = [
  ...sizes(ALUMINUM_DOOR_PRICE_CARDS).map(([w, h]) => wing("alDoor", w, h, ["open"])),
  // „Крилото се изработва с размера на отвора“ – тук размерът в „Цени“ е на самото крило.
  ...sizes(SINGLE_SLIDING_PRICE_CARDS).map(([width, height]) => ({ width, height })),
  ...sizes(DOUBLE_SLIDING_PRICE_CARDS).map(([w, h]) => wing("alSlidingDouble", w, h, ["open", "open"])),
  ...sizes(FOUR_PANEL_SLIDING_PRICE_CARDS).map(([w, h]) => wing("alSlidingDouble", w, h, ["open", "open", "open", "open"])),
];

test("обичайните крила са най-големите от готовите примери за PVC и за алуминий", () => {
  const area = (w: WingSize) => w.width * w.height;
  for (const [usual, examples] of [[USUAL_WINGS.pvc, pvcExamples], [USUAL_WINGS.aluminium, aluminiumExamples]]) {
    assert.equal(area(usual[0]), Math.max(...examples.map(area)), "първото е най-голямото");
    for (const u of usual) assert.ok(examples.some((e) => e.width === u.width && e.height === u.height), `${u.width} × ${u.height} не е от примерите`);
    for (const e of examples) assert.ok(usual.some((u) => e.width <= u.width && e.height <= u.height), `наш пример ${e.width} × ${e.height} излиза като необичаен`);
  }
});

const form = (product: ProductId, width: string, height: string, panes: Pane[] = ["open"], patch: Partial<WindowForm> = {}): WindowForm => ({
  ...emptyWindow(),
  product,
  width,
  height,
  panes,
  ...patch,
});

test("точно на границата няма бележка, над нея има, а цената остава", () => {
  const cases: [WindowForm, boolean][] = [
    [form("vivaplast", "700", "2250"), false],
    [form("vivaplast", "701", "2250"), true],
    [form("vivaplast", "700", "2251"), true],
    [form("aluplastDoor", "1000", "2100"), false],
    [form("aluplastDoor", "1000", "2101"), true],
    [form("vivaplast", "2800", "1700", ["open", "fixed", "open"]), false],
    [form("vivaplast", "6000", "2700", ["fixed"]), false],
    [form("alSlidingSingle", "2000", "2000"), false],
    [form("alSlidingSingle", "2002", "2000"), true],
    [form("alWindow", "1038", "2200"), false],
    [form("alWindow", "1039", "2200"), true],
    [form("vivaplast", "3000", "2500", ["open"], { manual: true, wings: [{ ...emptyWing(), width: "600", height: "600" }, { ...emptyWing(), width: "1000", height: "2300" }] }), true],
    [form("vivaplast", "", "", ["open"], { withoutFrame: true, wings: [{ ...emptyWing(), width: "1000", height: "2300" }] }), true],
  ];
  for (const [f, big] of cases) {
    const name = `${f.product} ${f.width} × ${f.height}`;
    const issues = windowIssues(DOGRAMA_PRICES, f);
    assert.equal(hasBigWing(f), big, name);
    assert.equal(issues.bigWing?.text, big ? BIG_WING_NOTE : undefined, name);
    assert.ok(!hasErrors(issues) && (priceWindow(f)?.price100 ?? 0) > 0, name);
  }
});

test("бележката за голямо крило е в офертата, в PDF файла и в запитването", () => {
  assert.equal(BIG_WING_NOTE, "Крилото е по-голямо от обичайното. Ще потвърдим дали може да се изработи.");
  const doc = (f: WindowForm) => buildOfferDoc({ ...emptyOffer(), number: "1", items: [{ id: "1", kind: "window", form: f }] }, new Date(2026, 11, 26));
  for (const [f, big] of [[form("vivaplast", "1500", "2400"), true], [form("vivaplast", "700", "2250"), false]] as const) {
    const d = doc(f);
    assert.equal(d.items[0].lines.includes(BIG_WING_NOTE), big);
    assert.equal(offerToText(d, { withClient: false }).includes(BIG_WING_NOTE), big);
    assert.equal(JSON.stringify(definition(d, "")).includes(BIG_WING_NOTE), big);
    assert.ok(d.total);
  }
});

test("двустранното плисе се прави до 4000 × 2600 мм, едностранното – до 2400 × 2600 мм", () => {
  const max = (type: "plisse" | "plisse2") => netRange(DOGRAMA_PRICES, type);
  assert.deepEqual([max("plisse2").maxWidth, max("plisse2").maxHeight], [4000, 2600]);
  assert.deepEqual([max("plisse").maxWidth, max("plisse").maxHeight], [2400, 2600]);
});
