/** Поправките в калкулатора за дограма от проверката през януари 2027 г. Номерата са от списъка с поправки. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { GLASS_NONE, GLASS_PANEL } from "@/lib/dogramaCalc";
import {
  emptyExtras,
  emptyWindow,
  emptyWing,
  extrasIssues,
  hasErrors,
  toWithoutFrame,
  windowIssues,
  withExtrasGlass,
  withGlass,
  withValidNetCounts,
  type ExtrasForm,
  type NetForm,
  type WindowForm,
} from "@/lib/dogramaForm";
import {
  buildOfferDoc,
  emptyOffer,
  hasDetails,
  newOfferNumber,
  offerToText,
  priceExtras,
  priceWindow,
  transportPlaces,
  type Offer,
  type OfferItem,
} from "@/lib/dogramaOffer";
import { definition } from "@/lib/dogramaOfferPdf";

const NOW = new Date(2027, 0, 1, 14, 5);
const windowForm = (patch: Partial<WindowForm> = {}): WindowForm => ({ ...emptyWindow(), width: "1500", height: "1400", ...patch });
const net = (patch: Partial<NetForm> = {}): NetForm => ({ ...emptyWing().net, type: "window", ...patch });
const issues = (form: WindowForm) => windowIssues(DOGRAMA_PRICES, form);
const netExtras = (patch: Partial<ExtrasForm> = {}): ExtrasForm => {
  const form = emptyExtras();
  return { ...form, netOn: true, net: { ...form.net, width: "700", height: "1400" }, ...patch };
};
const offer = (items: OfferItem[], patch: Partial<Offer> = {}): Offer => ({ ...emptyOffer(), number: "1", items, ...patch });

test("12: аргон и дистанционер без стъклопакет не се смятат и отметките се изчистват", () => {
  const extras = { argon: true, pvcSpacer: true };
  for (const glass of [GLASS_NONE, GLASS_PANEL, "single-bw4"]) {
    assert.equal(priceWindow(windowForm({ glass, ...extras }))?.price100, priceWindow(windowForm({ glass }))?.price100, glass);
    const cleared = withGlass(windowForm(extras), { glass });
    assert.deepEqual([cleared.argon, cleared.pvcSpacer], [false, false], glass);
  }
  const withIgu = priceWindow(windowForm(extras))?.price100 ?? 0;
  assert.ok(withIgu > (priceWindow(windowForm())?.price100 ?? 0));
  // Стига единият от двата пълнежа да е стъклопакет.
  for (const mixed of [{ glass: "bw-bw-24", glass2: GLASS_PANEL }, { glass: GLASS_PANEL, glass2: "bw-bw-24" }]) {
    const form = withGlass(windowForm({ ...extras, twoGlasses: true }), mixed);
    assert.ok(form.argon && form.pvcSpacer);
    assert.ok((priceWindow(form)?.price100 ?? 0) > (priceWindow({ ...form, argon: false, pvcSpacer: false })?.price100 ?? 0));
  }
  // Вторият пълнеж не важи, когато не е включен.
  assert.equal(withGlass(windowForm({ ...extras, glass2: "bw-bw-24" }), { glass: GLASS_PANEL }).argon, false);
});

test("12: същото в „Само добавки“", () => {
  const base = emptyExtras();
  const form = (id: string, on: boolean): ExtrasForm => ({
    ...base,
    glassOn: true,
    glass: { ...base.glass, id, argon: on, pvcSpacer: on, rows: [{ width: "1000", height: "1000", count: "1" }] },
  });
  assert.equal(priceExtras(form("single-bw4", true))?.price100, priceExtras(form("single-bw4", false))?.price100);
  assert.ok((priceExtras(form("bw-bw-24", true))?.price100 ?? 0) > (priceExtras(form("bw-bw-24", false))?.price100 ?? 0));
  assert.deepEqual([withExtrasGlass(form("bw-bw-24", true), GLASS_PANEL).glass.argon, withExtrasGlass(form("bw-bw-24", true), "bw-ka-24").glass.argon], [false, true]);
});

test("13: комарник с монтаж и прозорец без монтаж – доставката не отпада", () => {
  const items: OfferItem[] = [
    { id: "n", kind: "extras", form: netExtras() },
    { id: "w", kind: "window", form: windowForm({ install: false }) },
  ];
  assert.deepEqual(transportPlaces(items), ["measure", "delivery", "outside"]);
  const doc = buildOfferDoc(offer(items, { transport: { place: "delivery", city: "", km: "", trips: "" } }), NOW);
  assert.deepEqual(doc.total, { price100: 310, price50: 330 });
  // При дограма с монтаж доставката в София остава безплатна.
  assert.deepEqual(transportPlaces([items[0], { id: "w", kind: "window", form: windowForm() }]), ["free", "outside"]);
  assert.ok(transportPlaces([items[1]]).includes("none"));
});

test("14: „Само крило, без рамка“ пази ръчно въведените размери", () => {
  const wings = [{ ...emptyWing(), width: "812", height: "1234", count: "2" }];
  const form = toWithoutFrame(windowForm({ manual: true, wings }));
  assert.ok(form.withoutFrame);
  assert.deepEqual(form.wings, wings);
  // При готово разделяне размерите се смятат, както досега.
  assert.deepEqual([toWithoutFrame(windowForm()).wings[0].width, toWithoutFrame(windowForm()).wings[0].height], ["692", "1324"]);
});

test("15: скрито поле за брой комарници не маха комарника и не спира цената", () => {
  const wings = (count: string) => [{ ...emptyWing(), net: net({ count }) }];
  const expected = priceWindow(windowForm({ wings: wings("") }))?.price100;
  for (const count of ["0", "1,5", "-1", "2", "abc"]) {
    const form = withValidNetCounts(windowForm({ wings: wings(count) }));
    assert.ok(!hasErrors(issues(form)), count);
    assert.equal(priceWindow(form)?.price100, expected, count);
  }
  // Докато полето се вижда, грешката се казва, а не се поправя мълчаливо.
  const two = (count: string) => windowForm({ panes: ["open", "open"], wings: wings(count) });
  for (const count of ["0", "1,5", "-1", "3"]) {
    assert.equal(withValidNetCounts(two(count)).wings[0].net.count, count);
    assert.equal(issues(two(count))["net.0.count"]?.level, "error", count);
  }
  assert.match(issues(two("3"))["net.0.count"].text, /повече от крилата/);
  for (const count of ["", "1", "2"]) assert.equal(issues(two(count))["net.0.count"], undefined, count);
});

test("16: при крила с различни размери се казва за кое е комарникът", () => {
  const wing = (width: string, n: NetForm) => ({ ...emptyWing(), width, height: "1300", net: n });
  const doc = (wings: WindowForm["wings"]) => buildOfferDoc(offer([{ id: "w", kind: "window", form: windowForm({ manual: true, wings }) }]), NOW);
  const two = doc([wing("600", net()), wing("750", emptyWing().net)]);
  const line = "Комарници: На панти за прозорец (25/17 мм), 1 бр. за крило 600 × 1300 мм";
  assert.ok(two.items[0].lines.includes(line), two.items[0].lines.join("\n"));
  assert.ok(offerToText(two, { withClient: false }).includes(line));
  assert.ok(JSON.stringify(definition(two, "")).includes(line));
  assert.ok(!doc([wing("600", net())]).items[0].lines.join().includes("за крило"));
});

test("17: размерите са само в цели милиметри", () => {
  for (const value of ["1000,1", "1000.5", "250,5"]) {
    assert.equal(issues(windowForm({ width: value })).width?.level, "error", value);
    assert.equal(extrasIssues(DOGRAMA_PRICES, netExtras({ net: { ...netExtras().net, width: value } }))["net.width"]?.level, "error", value);
  }
  assert.equal(issues(windowForm({ width: "1000,1" })).width?.fix, "1000");
  assert.equal(issues(windowForm({ sills: { ...emptyWindow().sills, internal: { id: "200", offset: "50,5" } } }))["sills.internal"]?.level, "error");
  assert.equal(issues(windowForm({ width: "1000" })).width, undefined);
});

test("18: останалите данни на предишен клиент се забелязват", () => {
  assert.equal(hasDetails(emptyOffer()), false);
  const client = { name: "", contact: "", address: "" };
  const transport = emptyOffer().transport;
  for (const patch of [{ number: "1" }, { client: { ...client, name: "Иван" } }, { client: { ...client, address: "София" } }, { transport: { ...transport, km: "30" } }]) {
    assert.ok(hasDetails({ ...emptyOffer(), ...patch }), JSON.stringify(patch));
  }
});

test("19: две оферти от една и съща минута имат различни номера", () => {
  const numbers = Array.from({ length: 50 }, () => newOfferNumber(NOW));
  for (const n of numbers) assert.match(n, /^20270101-1405-[2-9A-HJKMNP-Z]{4}$/);
  assert.ok(new Set(numbers).size >= 49);
  // Номерът е в офертата и не се прави наново при всяко теглене.
  const saved = offer([{ id: "w", kind: "window", form: windowForm() }], { number: numbers[0] });
  assert.deepEqual([buildOfferDoc(saved, NOW).number, buildOfferDoc(saved, new Date()).number], [numbers[0], numbers[0]]);
});

test("22: при нисък прозорец съобщението е за височината, при тесни части – за ширината", () => {
  assert.match(issues(windowForm({ height: "400" })).layout?.text ?? "", /ниски.*височината/);
  assert.match(issues(windowForm({ width: "600" })).layout?.text ?? "", /тесни.*ширината/);
});
