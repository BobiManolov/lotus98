/** Поръчката от калкулатора за комарници: суми, текст за запитването и запазване в браузъра. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyNetOrder, loadNetOrder, NET_ORDER_STORAGE_KEY, netOrderToText, netOrderTotals, saveNetOrder, type NetOrder, type NetOrderItem } from "@/lib/netOrder";

const item = (patch: Partial<NetOrderItem> = {}): NetOrderItem => ({ id: "a", type: "static", width: 700, height: 1400, count: 1, colored: false, frame: false, springHinges: false, ...patch });
const order = (items: NetOrderItem[], services: Partial<NetOrder["services"]> = {}): NetOrder => ({ items, services: { ...emptyNetOrder().services, ...services } });

function fakeStorage() {
  const data = new Map<string, string>();
  const localStorage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  Object.assign(globalThis, { window: { localStorage } });
  return data;
}

test("монтажът е за всеки комарник и води задължителна доставка", () => {
  const plain = netOrderTotals(order([item({ count: 3 })]));
  const installed = netOrderTotals(order([item({ count: 3 })], { montage: true }));
  assert.deepEqual([plain.sumItems, plain.grand, plain.pieces], [105, 105, 3]);
  assert.equal(installed.grand, 105 + installed.montage + 20);
  assert.ok(installed.montage > 0);
});

test("запитването съдържа всички комарници, услугите и двете суми", () => {
  const o = order([item({ count: 2 }), item({ id: "b", type: "door", width: 800, height: 2000, colored: true, springHinges: true })], { montage: true });
  const text = netOrderToText(o);
  const totals = netOrderTotals(o);
  assert.match(text, /1\. Статичен комарник \(25\/17 мм\)\n {3}700 × 1400 мм, 2 бр\. · Цвят: бял\n/);
  assert.match(text, /2\. Комарник на панти за балконска врата .*\n {3}800 × 2000 мм, 1 бр\. · Цвят: цветен · с напрегнати панти\n/);
  assert.ok(text.includes(`Общо при 100% аванс: ${totals.grand} €`) && text.includes(`Общо при 50% аванс: ${totals.grand50} €`), text);
  assert.ok(!/NaN|undefined|null/.test(text));
});

test("поръчката остава след презареждане, а цените се смятат наново", () => {
  const data = fakeStorage();
  const o = order([item(), item({ id: "b", type: "roller" })], { delivery: true });
  saveNetOrder(o);
  assert.deepEqual(loadNetOrder(), o);
  assert.ok(!data.get(NET_ORDER_STORAGE_KEY)?.includes("price"));
  saveNetOrder(emptyNetOrder());
  assert.equal(data.size, 0);
});

test("повреден, стар или невъзможен запис не чупи калкулатора", () => {
  const data = fakeStorage();
  for (const raw of ["", "{", "null", "[]", '{"version":1}', JSON.stringify({ version: 1, savedAt: 1, order: order([item()]) })]) {
    data.set(NET_ORDER_STORAGE_KEY, raw);
    assert.deepEqual(loadNetOrder(), emptyNetOrder(), raw);
  }
  const bad = [{ type: "няма" }, item({ width: 99999 }), item({ count: 0 }), item({ count: 1.5 }), item()];
  data.set(NET_ORDER_STORAGE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), order: { items: bad } }));
  assert.deepEqual(loadNetOrder().items, [item()]);
});
