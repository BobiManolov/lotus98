/** Офертата: сборове, текст, транспорт и запазването ѝ в браузъра. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { floorLabel } from "@/content/dogramaTexts";
import { emptyExtras, emptyWindow, type ExtrasForm, type SillKey, type WindowForm } from "@/lib/dogramaForm";
import { SERVICE_RADIUS_KM, TRANSPORT } from "@/content/site";
import {
  buildOfferDoc,
  effectiveTransport,
  emptyOffer,
  euro,
  FAR_NOTE,
  isTooFar,
  needsKilometers,
  offerToText,
  transportPlaces,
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
  const price100 = doc.total?.price100 ?? 0;
  // Закръгляне до 10 € на общата сума и до 1 € на всяка позиция.
  assert.ok(Math.abs(sum - price100) <= 5 + 30, `${sum} и ${price100}`);
  const text = offerToText(doc, { withClient: false });
  assert.ok(text.includes(`Общо при 100% аванс: ${euro(price100).replace(/\u00a0/g, " ")}`));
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
  assert.equal(doc.transport.label, "Транспорт извън София, Перник: 30,5 км × 2 курса (вземане на размери и монтаж)");
});

const outside = (items: OfferItem[], km: string, trips = "") => buildOfferDoc(offer(items, { place: "outside", km, trips }), NOW);
const value = (doc: { transport: { value: string } }) => doc.transport.value.replace(/\u00a0/g, " ");
const net = (install: boolean): OfferItem => {
  const form = emptyExtras();
  return { id: "n", kind: "extras", form: { ...form, install, netOn: true, net: { ...form.net, width: "700", height: "1400" } } };
};

test("извън София: с монтаж 2 курса, без монтаж 1, а с вземане на размери пак 2", () => {
  const withInstall = outside([item("1")], "30");
  assert.deepEqual([withInstall.transport.label, value(withInstall)], ["Транспорт извън София: 30 км × 2 курса (вземане на размери и монтаж)", "42 €"]);
  const without = outside([item("1", { install: false })], "30");
  assert.deepEqual([without.transport.label, value(without)], ["Транспорт извън София: 30 км × 1 курс (само доставка)", "21 €"]);
  const measured = outside([item("1", { install: false })], "30", "2");
  assert.deepEqual([measured.transport.label, value(measured)], ["Транспорт извън София: 30 км × 2 курса (вземане на размери и доставка)", "42 €"]);
  // С монтаж не може да са по-малко от 2; стига и едно изделие с монтаж, също и добавка.
  assert.equal(value(outside([item("1")], "30", "1")), "42 €");
  assert.equal(value(outside([item("1", { install: false }), item("2")], "30")), "42 €");
  assert.deepEqual([value(outside([net(true)], "30")), value(outside([net(false)], "30"))], ["42 €", "21 €"]);
});

test("добавки: не се предлага монтаж, който фирмата не прави върху вече монтирана дограма", () => {
  const base = emptyExtras();
  const extras = (patch: Partial<ExtrasForm>): OfferItem => ({ id: "e", kind: "extras", form: { ...base, ...patch } });
  const price = (patch: Partial<ExtrasForm>) => buildOfferDoc(offer([extras(patch)]), NOW).items[0];
  const glass = { glassOn: true, glass: { ...base.glass, floor: "4", rows: [{ width: "1000", height: "1500", count: "1" }] } };
  const sill = (key: SillKey) => ({ sillsOn: true, sills: { ...base.sills, [key]: { id: "200", length: "2000" } } });

  // Стъклопакет и външен перваз: с монтаж само ако дограмата е монтирана от нас.
  for (const part of [glass, sill("external")]) {
    const theirs = price({ ...part, install: true });
    assert.equal(theirs.price100, price({ ...part, install: false }).price100);
    assert.ok(theirs.lines.some((l) => l.endsWith("Без монтаж")), theirs.lines.join("\n"));
    assert.ok(price({ ...part, install: true, ourFrames: true }).price100 > theirs.price100);
  }
  const ours = price({ ...glass, install: true, ourFrames: true });
  assert.equal(ours.price100 - price({ ...glass, install: false }).price100, Math.round(DOGRAMA_PRICES.install.glassSmall + 13.5));
  assert.ok(ours.lines.includes("Качване до етаж 4 без асансьор"));

  // Вътрешен перваз и козирка: никога.
  for (const key of ["internal", "canopy"] as const) {
    assert.equal(price({ ...sill(key), install: true, ourFrames: true }).price100, price({ ...sill(key), install: false }).price100, key);
  }

  // Заедно с нещо, което монтираме, се казва кое остава без монтаж. Транспортът е според това какво наистина се монтира.
  const net = { netOn: true, net: { ...base.net, width: "700", height: "1400" } };
  assert.ok(price({ ...glass, ...sill("internal"), ...net }).lines.includes("Без монтаж остават: вътрешен перваз, стъклопакет"));
  assert.deepEqual([value(outside([extras(glass)], "30")), value(outside([extras({ ...glass, ...net })], "30"))], ["21 €", "42 €"]);
});

test("текстът за транспорта извън София казва същото, което смята калкулаторът", () => {
  const price = TRANSPORT_FINAL.perKm.replace(/\u00a0/g, " ");
  const text = TRANSPORT.outside.replace(/\u00a0/g, " ");
  assert.ok(text.includes(`${price} за един курс`), text);
  assert.ok(text.includes(`С монтаж са 2 курса – един за вземане на размери и един за монтажа, например ${value(outside([item("1")], "30"))} за обект на 30 км`), text);
  assert.ok(text.includes(`Без монтаж е 1 курс, тоест ${value(outside([item("1", { install: false })], "30"))} за същия обект`), text);
  assert.ok(text.includes(`до ${SERVICE_RADIUS_KM} км`), text);
});

test("до 70 км включително има обща цена, над тях – телефон вместо сума", () => {
  assert.equal(SERVICE_RADIUS_KM, 70);
  assert.match(FAR_NOTE, /0894 724 164/);
  for (const km of ["1", "69,9", "70", "70,0"]) assert.ok(outside([item("1")], km).total, km);
  for (const km of ["70,1", "71", "200", "99999999"]) {
    const doc = outside([item("1")], km);
    assert.deepEqual([doc.total, doc.transport.value], [null, "не е сметнат"], km);
    const text = offerToText(doc, { withClient: false });
    assert.ok(text.includes(FAR_NOTE) && !text.includes("Общо при"), text);
    const pdf = JSON.stringify(definition(doc, ""));
    assert.ok(pdf.includes(FAR_NOTE) && !pdf.includes("Общо при"));
    // Цената на самото изделие остава.
    assert.ok(doc.items[0].price100 > 0);
  }
  // Километрите не пречат, когато обектът е в София.
  assert.ok(buildOfferDoc(offer([item("1")], { place: "free", km: "200" }), NOW).total);
});

test("без разбираеми километри транспортът не влиза в сумата и това се казва", () => {
  const free = buildOfferDoc(offer([item("1")]), NOW).total;
  for (const km of ["abc", "-30", "0", ""]) {
    const o = offer([item("1")], { place: "outside", km });
    assert.ok(needsKilometers(o) && !isTooFar(effectiveTransport(o)), km);
    const doc = buildOfferDoc(o, NOW);
    assert.match(doc.transport.value, /не е сметнат/);
    assert.deepEqual(doc.total, free);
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

test("недовършена редакция на добавка не се продължава в „Дограма“, а офертата остава", () => {
  const data = fakeStorage();
  const extras: ExtrasForm = { ...emptyExtras(), netOn: true };
  const items: OfferItem[] = [item("a"), { id: "n", kind: "extras", form: extras }];
  // Записите отпреди промяната пазят и отворения раздел.
  const write = (editingId: string | null) =>
    data.set(OFFER_STORAGE_KEY, JSON.stringify({ version: 2, savedAt: Date.now(), state: { ...emptyState(), tab: "extras", extras, offer: offer(items), editingId } }));
  write("n");
  assert.deepEqual(loadState(), { ...emptyState(), offer: offer(items) });
  write(null);
  assert.deepEqual(loadState(), { ...emptyState(), extras, offer: offer(items) });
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
  assert.ok((buildOfferDoc(state.offer, NOW).total?.price100 ?? 0) > 0);
});

test("записан външен перваз или козирка 300 мм се маха, а вътрешният остава", () => {
  const data = fakeStorage();
  for (const key of ["external", "canopy"] as const) assert.deepEqual(DOGRAMA_PRICES.sills[key].map((s) => s.id), ["100", "150", "200", "250"]);
  const sills = { internal: { id: "300", offset: "" }, external: { id: "300", offset: "50" }, canopy: { id: "250", offset: "" } };
  const extras = { ...emptyExtras(), sillsOn: true, sills: { internal: { id: "300", length: "900" }, external: { id: "200", length: "900" }, canopy: { id: "300", length: "900" } } };
  data.set(OFFER_STORAGE_KEY, JSON.stringify({ version: 2, savedAt: Date.now(), state: { ...emptyState(), window: { ...emptyState().window, sills }, extras } }));
  const state = loadState();
  assert.deepEqual(state.window.sills, { ...sills, external: { id: "", offset: "" } });
  assert.deepEqual(state.extras.sills, { ...extras.sills, canopy: { id: "", length: "" } });
});

test("в стар запис двата курса извън София не са избор на клиента", () => {
  const data = fakeStorage();
  const saved = offer([item("1", { install: false })], { place: "outside", km: "30", trips: "2" });
  const write = (version: number) => data.set(OFFER_STORAGE_KEY, JSON.stringify({ version, savedAt: Date.now(), state: { ...emptyState(), offer: saved } }));
  write(1);
  assert.equal(effectiveTransport(loadState().offer).trips, 1);
  write(2);
  assert.equal(effectiveTransport(loadState().offer).trips, 2);
});

test("забранена памет: страницата тръгва празна и казва, че не може да запази", () => {
  const blocked = () => {
    throw new Error("SecurityError");
  };
  Object.assign(globalThis, { window: { localStorage: { getItem: blocked, setItem: blocked, removeItem: blocked } } });
  assert.deepEqual(loadState(), emptyState());
  assert.equal(saveState(emptyState()), false);
});

test("без монтаж: само размери е 1 курс, размери и доставка са 2", () => {
  const items = [item("1", { install: false })];
  const transport = (place: "sizes" | "measure" | "delivery") =>
    buildOfferDoc({ ...emptyOffer(), items, transport: { place, city: "", km: "", trips: "" } }, new Date()).transport;
  assert.ok(transportPlaces(items).includes("sizes"));
  assert.equal(transport("sizes").label, "Вземане на размери в София, 1 курс");
  assert.equal(transport("measure").label, "Вземане на размери и доставка в София, 2 курса");
  const euros = (place: "sizes" | "measure" | "delivery") => Number.parseInt(transport(place).value, 10);
  assert.ok(Math.abs(euros("measure") - 2 * euros("sizes")) <= 1);
  assert.equal(euros("sizes"), euros("delivery"));
});
