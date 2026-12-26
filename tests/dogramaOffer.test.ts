/** Офертата: сборове, текст, транспорт и запазването ѝ в браузъра. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { floorLabel } from "@/content/dogramaTexts";
import { emptyExtras, emptyWindow, type WindowForm } from "@/lib/dogramaForm";
import { TRANSPORT } from "@/content/site";
import {
  buildOfferDoc,
  effectiveTransport,
  emptyOffer,
  euro,
  MAX_KM,
  minTrips,
  needsKilometers,
  offerToText,
  TRANSPORT_FINAL,
  type Offer,
  type OfferItem,
} from "@/lib/dogramaOffer";
import { definition } from "@/lib/dogramaOfferPdf";
import { emptyState, loadState, OFFER_STORAGE_KEY, readSaved, saveState } from "@/lib/dogramaStorage";

const NOW = new Date(2026, 11, 26);
const item = (id: string, patch: Partial<WindowForm> = {}): OfferItem => ({ id, kind: "window", form: { ...emptyWindow(), width: "1500", height: "1400", ...patch } });
const offer = (items: OfferItem[], transport: Partial<Offer["transport"]> = {}): Offer => ({ ...emptyOffer(), number: "1", items, transport: { ...emptyOffer().transport, ...transport } });

test("30 позиции: сборът в документа и в текста е един и същ", () => {
  const items = Array.from({ length: 30 }, (_, i) => item(String(i), { width: String(900 + i * 71), count: String(1 + (i % 3)) }));
  const doc = buildOfferDoc(offer(items), NOW);
  assert.equal(doc.items.length, 30);
  const sum = doc.items.reduce((s, i) => s + i.price100, 0);
  // Закръгляне до 10 € на общата сума и до 1 € на всяка позиция.
  assert.ok(Math.abs(sum - doc.price100) <= 5 + 30, `${sum} и ${doc.price100}`);
  const text = offerToText(doc, { withClient: false });
  assert.ok(text.includes(`Общо при 100% аванс: ${euro(doc.price100).replace(/\u00a0/g, " ")}`));
  assert.ok(!/NaN|undefined|Infinity|null/.test(text));
});

test("при няколко еднакви изделия е казано за колко е цената", () => {
  const lines = (count: string) => buildOfferDoc(offer([item("1", { count })]), NOW).items[0].lines.join("\n");
  assert.match(lines("3"), /Описанието е за едно изделие, цената е за всички 3\./);
  assert.doesNotMatch(lines("1"), /Описанието е за/);
});

test("етажите са с правилно окончание", () => {
  assert.deepEqual(
    [2, 3, 7, 8, 11, 12, 17, 18, 20, 21, 22, 23].map(floorLabel),
    ["2-ри", "3-ти", "7-ми", "8-ми", "11-ти", "12-ти", "17-ти", "18-ти", "20-ти", "21-ви", "22-ри", "23-ти"].map((n) => `${n} етаж`),
  );
});

test("процентите на двете стъкла и километрите са четими", () => {
  const doc = buildOfferDoc(offer([item("1", { twoGlasses: true, glassPercent: "64.1" })], { place: "outside", city: "Перник", km: "30,5" }), NOW);
  assert.ok(doc.items[0].lines.some((l) => l.includes("(64,1%)") && l.includes("(35,9%)")), doc.items[0].lines.join("\n"));
  assert.equal(doc.transport.label, "Транспорт извън София, Перник: 30,5 км × 2 курса");
});

test("текстът за транспорта извън София казва същото, което смята калкулаторът", () => {
  const doc = buildOfferDoc(offer([item("1")], { place: "outside", km: "30", trips: "1" }), NOW);
  assert.match(doc.transport.label, /30 км × 2 курса$/, "най-малко 2 курса");
  const price = TRANSPORT_FINAL.perKm.replace(/\u00a0/g, " ");
  assert.ok(TRANSPORT.outside.includes(`${price} за един курс и се смятат поне ${minTrips("outside")} курса`), TRANSPORT.outside);
  assert.ok(TRANSPORT.outside.includes(`30 км × 2 курса × 0,70 € = ${doc.transport.value.replace(/\u00a0/g, " ")}`), doc.transport.value);
});

test("невъзможни километри не влизат в сумата", () => {
  for (const km of ["99999999", String(MAX_KM + 1), "abc", "-30", ""]) {
    const o = offer([item("1")], { place: "outside", km });
    assert.equal(effectiveTransport(o).km, 0, km);
    assert.ok(needsKilometers(o), km);
    assert.match(buildOfferDoc(o, NOW).transport.value, /не е сметнат/);
  }
});

test("дълга дума без интервали се пренася в PDF файла и текстът не се променя", () => {
  const link = `https://example.com/${"snimka".repeat(30)}`;
  const doc = buildOfferDoc(offer([item("1", { notes: `виж ${link} моля` })]), NOW);
  const parts: { text: string; wordBreak?: string }[] = [];
  JSON.stringify(definition(doc, ""), (_, v) => {
    if (typeof v?.text === "string") parts.push(v);
    return v;
  });
  assert.deepEqual(parts.filter((p) => p.wordBreak === "break-all").map((p) => p.text), [link]);
  assert.ok(parts.some((p) => p.text === "Бележка: виж ") && parts.some((p) => p.text === " моля"));
});

/** Памет на браузъра за тестовете. */
function fakeStorage() {
  const data = new Map<string, string>();
  const localStorage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  Object.assign(globalThis, { window: { localStorage } });
  return data;
}

test("записът пази офертата и коя позиция се редактира", () => {
  fakeStorage();
  const state = { ...emptyState(), offer: offer([item("a"), item("b")]), editingId: "b" };
  assert.ok(saveState(state));
  assert.deepEqual(loadState(), state);
  assert.ok((readSaved()?.savedAt ?? 0) > 0);
  saveState({ ...state, editingId: "изтрита" });
  assert.equal(loadState().editingId, null);
});

test("повреден или стар запис не чупи страницата", () => {
  const data = fakeStorage();
  const write = (state: unknown) => data.set(OFFER_STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), state }));
  for (const raw of ["", "{", "null", "[]", '{"version":1}']) {
    data.set(OFFER_STORAGE_KEY, raw);
    assert.deepEqual(loadState(), emptyState(), raw);
  }
  // Крило без комарник и стъкло, което вече го няма в цените.
  write({ tab: "window", window: { wings: [{ width: "700" }], glass: "няма-такова" }, extras: {}, offer: { items: [{ id: "a", kind: "window", form: { width: "1500", height: "1400", wings: [] } }] } });
  const state = loadState();
  assert.equal(state.window.wings[0].net.type, "");
  assert.equal(state.window.glass, DOGRAMA_PRICES.glass[0].id);
  assert.equal(state.offer.items[0].kind === "window" && state.offer.items[0].form.wings.length, 1);
  assert.deepEqual(state.extras, emptyExtras());
  assert.ok(buildOfferDoc(state.offer, NOW).price100 > 0);
});

test("забранена памет: страницата тръгва празна и казва, че не може да запази", () => {
  const blocked = () => {
    throw new Error("SecurityError");
  };
  Object.assign(globalThis, { window: { localStorage: { getItem: blocked, setItem: blocked, removeItem: blocked } } });
  assert.deepEqual(loadState(), emptyState());
  assert.equal(saveState(emptyState()), false);
});
