/**
 * Какво въвежда клиентът: грешни числа, смяна на избора и рисунката.
 * Всеки тест пази поправена грешка от проверката на калкулаторите през декември 2026 г.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import type { ProductId } from "@/lib/dogramaCalc";
import { drawingParts } from "@/lib/dogramaDrawing";
import {
  emptyExtras,
  emptyWindow,
  emptyWing,
  extrasIssues,
  hasErrors,
  layoutsFor,
  layoutSizes,
  num,
  toLayout,
  toManual,
  windowIssues,
  withProduct,
  type ExtrasForm,
  type WindowForm,
} from "@/lib/dogramaForm";
import { priceExtras, priceWindow } from "@/lib/dogramaOffer";

const PRODUCTS: ProductId[] = ["vivaplast", "aluplast", "vivaplastDoor", "aluplastDoor", "alWindow", "alDoor", "alSlidingSingle", "alSlidingDouble", "alSlidingTriple"];
const windowForm = (patch: Partial<WindowForm> = {}): WindowForm => ({ ...emptyWindow(), width: "1500", height: "1400", ...patch });
const netExtras = (patch: Partial<ExtrasForm["net"]> = {}): ExtrasForm => {
  const form = emptyExtras();
  return { ...form, netOn: true, net: { ...form.net, width: "700", height: "1300", ...patch } };
};
/** Цената, която вижда клиентът: при грешка в поле няма цена. */
const shown = (form: WindowForm) => (hasErrors(windowIssues(DOGRAMA_PRICES, form)) ? null : (priceWindow(form)?.price100 ?? null));
const shownExtras = (form: ExtrasForm) => (hasErrors(extrasIssues(DOGRAMA_PRICES, form)) ? null : (priceExtras(form)?.price100 ?? null));

test("числата се четат само като числа", () => {
  assert.deepEqual(["1500", " 1 500 ", "1500,5", "1500.5", ".5"].map(num), [1500, 1500, 1500.5, 1500.5, 0.5]);
  for (const bad of ["", "abc", "-5", "1e3", "0x7D0", "Infinity", "NaN", "1500мм", "1,2,3", "--5"]) assert.equal(num(bad), 0, bad);
});

test("никое въведено число не дава NaN, безкрайност, нула или отрицателна цена", () => {
  const values = ["", " ", "0", "-1", "-1500", "abc", "1,5", "1.5", "150", "1e9", "0x7D0", "Infinity", "NaN", "99999999999", "1000", "1001", "2.7", "−3", "6000", "6001"];
  const good = (price: number | null, what: string) => assert.ok(price === null || (Number.isSafeInteger(price) && price > 0), `${what}: ${price}`);
  for (const v of values) {
    for (const key of ["width", "height", "count", "wingWidth", "snappers", "angles", "irregularPanes", "glassPercent"] as const) {
      good(shown(windowForm({ angles: "1", twoGlasses: true, [key]: v })), `${key}=${v}`);
    }
    for (const key of ["width", "height", "count", "tilt"] as const) {
      good(shown(windowForm({ manual: true, wings: [{ ...emptyWing(), width: "700", height: "1300", [key]: v }] })), `крило ${key}=${v}`);
      if (key !== "tilt") good(shownExtras(netExtras({ [key]: v })), `комарник ${key}=${v}`);
    }
    for (const key of ["length", "count"] as const) {
      good(shown(windowForm({ manual: true, dividers: [{ length: "1300", count: "1", [key]: v }] })), `делител ${key}=${v}`);
      good(shown(windowForm({ adapters: { straight: { length: "1400", count: "1", [key]: v }, free: { length: "", count: "" } } })), `адаптор ${key}=${v}`);
      const extras = emptyExtras();
      good(shownExtras({ ...extras, adapterOn: true, adapter: { ...extras.adapter, length: "1400", [key]: v } }), `добавка адаптор ${key}=${v}`);
    }
    const sills = { ...emptyWindow().sills, internal: { id: "200", offset: v } };
    good(shown(windowForm({ sills })), `удължаване=${v}`);
  }
});

test("празен брой комарници в „Само добавки“ е един, а не безкрайно много", () => {
  assert.equal(shownExtras(netExtras({ count: "" })), shownExtras(netExtras({ count: "1" })));
  for (const count of ["0", "-3", "2.7", "abc", "1001"]) assert.equal(shownExtras(netExtras({ count })), null, count);
  assert.equal(shownExtras(netExtras({ count: "1000" })), 1000 * (shownExtras(netExtras()) ?? 0));
});

test("броят трябва да е цяло число", () => {
  for (const count of ["0", "-2", "2.7", "abc", "1001"]) assert.equal(windowIssues(DOGRAMA_PRICES, windowForm({ count })).count?.level, "error", count);
  assert.equal(shown(windowForm({ count: "" })), shown(windowForm()));
  assert.equal(windowIssues(DOGRAMA_PRICES, windowForm({ count: "1000" })).count, undefined);
});

test("размер в сантиметри или метри не дава цена, а предлага поправка", () => {
  for (const [value, fix] of [["150", "1500"], ["1,5", "1500"], ["1.500", "1500"]]) {
    const issue = windowIssues(DOGRAMA_PRICES, windowForm({ width: value })).width;
    assert.deepEqual([issue?.level, issue?.fix], ["error", fix]);
  }
});

test("скъсяването на перваза не може да е колкото целия перваз", () => {
  const sills = (offset: string) => ({ ...emptyWindow().sills, internal: { id: "200", offset } });
  for (const offset of ["-1500", "-9000", "abc", "5000"]) assert.equal(shown(windowForm({ sills: sills(offset) })), null, offset);
  assert.ok((shown(windowForm({ sills: sills("−50") })) ?? 0) < (shown(windowForm({ sills: sills("") })) ?? 0));
});

test("„Не се отваря“ → „Друго“ → „Едно крило“ → „Друго“ не чупи страницата и пази избора на комарник", () => {
  let form = toManual(windowForm({ panes: ["fixed"] }));
  assert.equal(form.wings.length, 0);
  form = toLayout(form, ["open"]);
  assert.equal(form.wings.length, 1);
  form = { ...form, wings: [{ ...form.wings[0], net: { ...form.wings[0].net, type: "window" } }] };
  const withNet = shown(form);
  form = toManual(form);
  assert.equal(form.wings[0].net.type, "window");
  assert.equal(shown(form), withNet);
  // Записаните форми без крила също не бива да чупят „Друго“.
  assert.equal(toManual({ ...windowForm({ panes: ["open"] }), wings: [] }).wings[0].net.type, "");
});

test("всяко готово разделяне се пренася в „Друго“ без промяна в цената", () => {
  for (const product of PRODUCTS) {
    for (const { panes, label } of layoutsFor(product)) {
      const form = toLayout(withProduct(windowForm({ width: "2400", height: "2100" }), product), panes);
      assert.ok(shown(form), `${product}: ${label}`);
      assert.equal(shown(toManual(form)), shown(form), `${product}: ${label}`);
    }
  }
});

test("бързо сменяне на материал и вид винаги оставя избор, който важи за изделието", () => {
  let form = windowForm({ width: "2400", height: "2100", tilt: "1", snappers: "2" });
  for (let i = 0; i < 200; i++) {
    const product = PRODUCTS[(i * 7) % PRODUCTS.length];
    form = withProduct(form, product);
    if (i % 5 === 0) form = toManual(form);
    if (i % 5 === 2) form = toLayout(form, layoutsFor(product)[i % layoutsFor(product).length].panes);
    const price = priceWindow(form)?.price100 ?? 0;
    assert.ok(Number.isSafeInteger(price) && price > 0, `${i} ${product}: ${price}`);
  }
});

test("крилата и делителите трябва да се побират в рамката", () => {
  const wing = (width: string, height: string, count: string) => ({ ...emptyWing(), width, height, count });
  const manual = (patch: Partial<WindowForm>) => windowIssues(DOGRAMA_PRICES, windowForm({ manual: true, ...patch })).layout?.level;
  assert.equal(manual({ wings: [wing("700", "1300", "3")] }), "error");
  assert.equal(manual({ wings: [wing("700", "1300", "2")], dividers: [{ length: "1300", count: "60" }] }), "error");
  assert.equal(manual({ wings: [wing("700", "1300", "2")], dividers: [{ length: "1300", count: "1" }] }), undefined);
  assert.equal(manual({ product: "alSlidingDouble", wings: [wing("780", "1320", "2")] }), undefined, "плъзгащите крила се застъпват");
});

test("при готово разделяне частите запълват рамката точно", () => {
  for (const product of PRODUCTS) {
    for (const { panes } of layoutsFor(product)) {
      for (const width of [900, 1500, 2337, 4100]) {
        const s = layoutSizes({ product, panes, threshold: "open", wingWidth: "", width: String(width), height: "2100" });
        assert.ok(s && s.wingHeight <= 2100 && s.paneWidths.every((w) => w > 0));
        const used = s.paneWidths.reduce((a, b) => a + b, 0) + 40 * s.dividers.reduce((a, d) => a + d.count, 0);
        const inside = product === "alSlidingSingle" ? width / 2 : width - 76;
        assert.ok(Math.abs(used - inside) <= panes.length, `${product} ${panes} ${width}: ${used} вместо ${inside}`);
      }
    }
  }
});

test("плъзгаща дограма и врата без крило нямат цена", () => {
  for (const product of ["alSlidingSingle", "alSlidingDouble", "alSlidingTriple", "alDoor", "vivaplastDoor"] as const) {
    assert.equal(shown(windowForm({ product, manual: true, wings: [] })), null, product);
  }
  assert.ok(shown(windowForm({ manual: true, wings: [] })), "неподвижният прозорец е без крила");
});

test("празен размер, който не влиза в цената, се казва на клиента", () => {
  const issues = windowIssues(DOGRAMA_PRICES, windowForm({ manual: true, wings: [emptyWing()], dividers: [{ length: "", count: "1" }] }));
  assert.equal(issues["wings.0.width"]?.level, "warning");
  assert.equal(issues["dividers.0.length"]?.level, "warning");
  const extras = netExtras();
  assert.equal(extrasIssues(DOGRAMA_PRICES, { ...extras, adapterOn: true })["adapter.length"]?.level, "warning");
  assert.deepEqual(extrasIssues(DOGRAMA_PRICES, { ...emptyExtras(), adapterOn: true }), {});
});

test("рисунката показва толкова крила, комарници и двуосови, колкото са избрани", () => {
  for (const product of PRODUCTS) {
    for (const { panes, label } of layoutsFor(product)) {
      const form = toLayout(withProduct(windowForm({ width: "2400", height: "2100" }), product), panes);
      const open = panes.filter((p) => p === "open").length;
      for (const f of [form, toManual(form)]) {
        const parts = drawingParts(f, 2400, 2100);
        assert.equal(parts.filter((p) => p.kind === "open").length, open, `${product}: ${label}, ръчно: ${f.manual}`);
        assert.ok(parts.every((p) => p.x >= 0 && p.y >= 0 && p.x + p.w <= 2403 && p.y + p.h <= 2103), `${product}: ${label} излиза от рамката`);
      }
    }
  }
  const two = windowForm({ panes: ["open", "open"], tilt: "1", wings: [{ ...emptyWing(), net: { ...emptyWing().net, type: "window", count: "1" } }] });
  const parts = drawingParts(two, 1500, 1400);
  assert.deepEqual([parts.filter((p) => p.tilt).length, parts.filter((p) => p.net).length], [1, 1]);
});
