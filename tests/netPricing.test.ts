/**
 * Един и същ комарник трябва да струва еднакво в калкулатора за комарници, в калкулатора за дограма
 * („Само добавки“ и към прозорец) и в картите на „PVC дограма – Цени“.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOGRAMA_FIXES } from "@/content/dogramaFixes";
import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { PVC_PRICING_CARDS } from "@/content/pvcPricesPageData";
import { calcExtras, type ExtrasInput } from "@/lib/dogramaCalc";
import { emptyWindow, type WindowForm } from "@/lib/dogramaForm";
import { priceWindow } from "@/lib/dogramaOffer";
import { at50, NET_EXTRAS, netLine, quoteNet, type NetChoice, type NetFields } from "@/lib/netPricing";

/** Както смята калкулаторът за комарници: единична цена по брой, плюс монтаж. */
function inNetCalculator(choice: NetChoice, count: number, install: boolean) {
  const q = quoteNet(choice);
  if (q.err !== undefined) return null;
  const price100 = q.unit * count + (install ? NET_EXTRAS.install * count : 0);
  return { price100, price50: at50(price100) };
}

function inDogramaCalculator(c: NetChoice, count: number, install: boolean) {
  const input: ExtrasInput = {
    color: c.colored ? "colored" : "white",
    install,
    sills: { internal: null, external: null, canopy: null },
    adapter: null,
    net: { type: c.type, width: c.width, height: c.height, count, springHinges: c.springHinges, frame25: c.frame, frame40: false },
    blinds: null,
    glass: null,
  };
  const r = calcExtras(DOGRAMA_PRICES, DOGRAMA_FIXES, input);
  return r && { price100: r.price100, price50: r.price50 };
}

test("еднаква цена в двата калкулатора за всички видове и размери", () => {
  let sizes = 0;
  let compared = 0;
  const yesNo = [false, true];
  for (const [type, table] of Object.entries(DOGRAMA_PRICES.nets.tables) as [NetType, { widths: number[]; rows: object }][]) {
    for (const rowHeight of Object.keys(table.rows).map(Number)) {
      for (const colWidth of table.widths) {
        sizes++;
        // Точно размерът от таблицата и един по-малък, който се закръглява нагоре.
        for (const [width, height] of [[colWidth, rowHeight], [colWidth - 37, rowHeight - 41]]) {
          for (const colored of yesNo) {
            for (const frame of type === "door" ? yesNo : [false]) {
              for (const springHinges of type === "door" ? yesNo : [false]) {
                for (const install of yesNo) {
                  for (const count of [1, 3]) {
                    const choice = { type, width, height, colored, frame, springHinges };
                    const net = inNetCalculator(choice, count, install);
                    assert.ok(net, `няма цена: ${JSON.stringify(choice)}`);
                    assert.deepEqual(net, inDogramaCalculator(choice, count, install), JSON.stringify({ ...choice, count, install }));
                    compared++;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  console.log(`Комарници: ${sizes} размера, ${compared} сравнения, всички съвпадат`);
  assert.equal(sizes, 653);
});

test("над най-големия размер и двата калкулатора нямат цена", () => {
  for (const [type, table] of Object.entries(DOGRAMA_PRICES.nets.tables)) {
    const width = Math.max(...table.widths) + 1;
    const height = Math.max(...Object.keys(table.rows).map(Number));
    const choice = { type: type as NetType, width, height, colored: false, frame: false, springHinges: false };
    assert.equal(inNetCalculator(choice, 1, false), null);
    assert.equal(inDogramaCalculator(choice, 1, false), null);
  }
});

test("цените, потвърдени от собственика", () => {
  const white = (type: NetType, width: number, height: number) => {
    const q = quoteNet({ type, width, height, colored: false, frame: false, springHinges: false });
    return q.err === undefined ? q.unit : null;
  };
  assert.deepEqual(
    [white("static", 600, 1400), white("window", 700, 1400), white("door", 700, 2000), white("roller", 700, 1400), white("plisse", 800, 2000), white("plisse2", 1800, 2200)],
    [33, 37, 65, 71, 200, 365],
  );
  assert.deepEqual([NET_EXTRAS.install, NET_EXTRAS.springHinges, NET_EXTRAS.frame.white, NET_EXTRAS.frame.colored], [12, 23, 35, 48]);
});

test("картите в „PVC дограма“ показват колкото добавя калкулаторът за дограма", () => {
  const window = (width: number, height: number, panes: WindowForm["panes"], type: NetType | "") => {
    const form = emptyWindow();
    form.width = String(width);
    form.height = String(height);
    form.panes = panes;
    form.wings[0].net.type = type;
    form.wings[0].net.count = "1";
    return priceWindow(form)?.gross ?? 0;
  };
  const factor = (1 - DOGRAMA_PRICES.advance.at50 / 100) * (1 - DOGRAMA_PRICES.advance.at100 / 100);
  const cases: [string, number, number, WindowForm["panes"], NetType, string][] = [
    ["std-2pane-1500-1400", 1500, 1400, ["open", "fixed"], "window", "комарник на панти"],
    ["std-2pane-1500-1400", 1500, 1400, ["open", "fixed"], "roller", "ролетен комарник"],
    ["std-3pane-center-2050-1350", 2050, 1350, ["fixed", "open", "fixed"], "window", "комарник на панти"],
    ["std-4pane-center-3300-1600", 3300, 1600, ["fixed", "open", "open", "fixed"], "roller", "ролетен комарник"],
    ["wide-three-2800-1700", 2800, 1700, ["open", "fixed", "open"], "roller", "ролетен комарник"],
    ["single-door-700-2000", 700, 2000, ["open"], "door", "комарник на панти"],
    ["l-door-window", 700, 2250, ["open"], "plisse", "комарник плисе"],
    ["square-500-500", 500, 500, ["open"], "window", "комарник на панти"],
  ];
  for (const [id, w, h, panes, type, label] of cases) {
    const added = Math.round((window(w, h, panes, type) - window(w, h, panes, "")) * factor);
    const row = PVC_PRICING_CARDS.find((c) => c.id === id)?.accessories.find((a) => a.label.startsWith(label));
    assert.equal(row?.value, `${added} €`, `${id}: ${label}`);
  }
});

const fields = (patch: Partial<NetFields>): NetFields => ({ type: "static", width: "700", height: "1400", count: "1", colored: false, frame: false, springHinges: false, ...patch });

test("калкулаторът за комарници не дава цена за невъзможен размер или брой", () => {
  assert.equal(netLine(fields({})).quote?.unit, 35);
  for (const width of ["", "0", "-700", "abc", "70", "0,7", "1e3", "99999", "1201"]) assert.equal(netLine(fields({ width })).quote, null, `ширина ${width}`);
  for (const count of ["0", "-5", "2.5", "abc", "1001"]) assert.equal(netLine(fields({ count })).quote, null, `брой ${count}`);
  assert.equal(netLine(fields({ width: "70" })).issues.width?.fix, "700");
  assert.match(netLine(fields({ height: "2401" })).issues.height?.text ?? "", /най-много до 1200 × 2400 мм/);
  assert.deepEqual([netLine(fields({ count: "" })).count, netLine(fields({ count: "1000" })).count], [1, 1000]);
});

test("дробен размер не дава цена, а предлага цели милиметри", () => {
  for (const [width, fix] of [["700,4", "700"], ["700.6", "701"]] as const) {
    const { quote, issues } = netLine(fields({ width }));
    assert.deepEqual([quote, issues.width?.level, issues.width?.fix], [null, "error", fix]);
  }
  // Самата сметка закръгля до милиметър: показаната стъпка и цената са от една и съща колона.
  for (const [width, step, price] of [[700.4, 700, 35], [700.6, 800, 36]] as const) {
    const quote = quoteNet({ type: "static", width, height: 1400, colored: false, frame: false, springHinges: false });
    assert.deepEqual(quote.err === undefined && [quote.tableWidth, quote.unit], [step, price]);
  }
  for (const width of [-700, 0, NaN]) assert.ok(quoteNet({ ...fields({}), width, height: 1400 }).err);
});
