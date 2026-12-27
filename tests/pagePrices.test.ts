/** Всяка цена в „Цени“ трябва да е равна на одобрената таблица (tests/fixtures/approvedPrices.json). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ALUMINUM_DOOR_PRICE_CARDS,
  ALUMINUM_DOORS_EXTRA_PRICING,
  DOUBLE_SLIDING_PRICE_CARDS,
  FOUR_PANEL_SLIDING_PRICE_CARDS,
  SINGLE_SLIDING_PRICE_CARDS,
  type SplitPriceCard,
} from "@/content/aluminumPricesPageData";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { ROLLER_REPAIR } from "@/content/netRepair";
import { PVC_DOOR_CARDS, PVC_GLAZING_SURCHARGES, PVC_PRICING_CARDS, PVC_TWO_WAY_MECHANISM, type PvcBrandPrices } from "@/content/pvcPricesPageData";
import { emptyWindow } from "@/lib/dogramaForm";
import { priceWindow, TRANSPORT_FINAL } from "@/lib/dogramaOffer";
import { SILL_INSTALL_PER_METER, sillPerMeter } from "@/lib/pagePrices";

type Row = [group: string, item: string, size: string, variant: string, price: number];
const { rows }: { rows: Row[] } = JSON.parse(readFileSync(new URL("./fixtures/approvedPrices.json", import.meta.url), "utf8"));

/** Капачките и зарязването са само текст в страницата за первази. */
const page = readFileSync(new URL("../src/app/prices/pervazi/page.tsx", import.meta.url), "utf8");
const inPage = (text: string) => Number(page.match(new RegExp(`${text}[^0-9]*<span className="font-semibold">(\\d+) €`))?.[1]);
const number = (text: string) => Number(text.replace(",", ".").match(/[\d.]+/)?.[0]);

function sitePrices(): Row[] {
  const { blinds, install } = DOGRAMA_PRICES;
  const brands = (p: PvcBrandPrices): [string, number][] => [
    ["VIVA PLAST бял", p.viva.white],
    ["VIVA PLAST декор", p.viva.colored],
    ["ALUPLAST бял", p.aluplast.white],
    ["ALUPLAST декор", p.aluplast.colored],
  ];
  const windows = PVC_PRICING_CARDS.flatMap(({ diagram: d, prices }) => {
    const wide = d.shape === "rectangle" ? (d.diagramDimWidthMm ?? d.widthMm) : 0;
    const high = d.shape === "rectangle" ? (d.diagramDimHeightMm ?? d.heightMm) : 0;
    const size =
      d.shape === "l-shape"
        ? `врата ${d.doorWidthMm} × ${d.heightMm} + ${d.widthMm - d.doorWidthMm} × ${d.transomHeightMm}`
        : `${wide} × ${high}`;
    return brands(prices).map(([variant, price]): Row => ["PVC прозорци", "", size, variant, price]);
  });
  const doors = PVC_DOOR_CARDS.flatMap((d) =>
    brands(d.prices).map(([variant, price]): Row => ["PVC врати с брава", "Врата с брава", `${d.widthMm} × ${d.heightMm}`, variant, price]),
  );
  const aluminium = (group: string, item: string, cards: SplitPriceCard[]) =>
    cards.flatMap((c) =>
      (["white", "color"] as const).flatMap((key) =>
        c[key].map((e): Row => {
          const variant = `${key === "white" ? "бял" : "цветен"}, ${e.label.toLowerCase().replace(" / ", "/")}`;
          return [group, item, c.size.replace(" x ", " × "), variant, number(e.price)];
        }),
      ),
    );
  const sills = (["white", "colored"] as const).flatMap((color) => {
    const name = color === "white" ? "бял" : "дървесен";
    return [
      ...["до 190", "200", "250", "300"].map((w): Row => ["Первази", "Вътрешен PVC перваз", `${w} мм`, name, sillPerMeter("internal", w.replace("до 190", "200"), color)]),
      ...["100", "150", "200", "250"].map((w): Row => ["Первази", "Външен ал. перваз", `${w} мм`, name, sillPerMeter("external", w, color)]),
    ];
  });
  const rollerRepair = (["upTo1600", "over1600"] as const).flatMap((key) =>
    ROLLER_REPAIR[key].map((price, i): Row => ["Ремонт на ролетни комарници", "Смяна на мрежа", `ширина ${ROLLER_REPAIR.widths[i]} мм`, key === "upTo1600" ? "до 1600 мм" : "над 1600 мм", price]),
  );
  const small = (item: string, size: string, variant: string, price: number): Row => ["Дребни суми", item, size, variant, price];
  const trim = ALUMINUM_DOORS_EXTRA_PRICING.rows.map((r) => number(r.value));
  return [
    ...windows,
    ...doors,
    ...aluminium("Алуминиеви врати", "Врата", ALUMINUM_DOOR_PRICE_CARDS),
    ...aluminium("Плъзгане", "Едно крило", SINGLE_SLIDING_PRICE_CARDS),
    ...aluminium("Плъзгане", "Две крила", DOUBLE_SLIDING_PRICE_CARDS),
    ...aluminium("Плъзгане", "Четири крила", FOUR_PANEL_SLIDING_PRICE_CARDS),
    ...sills,
    ...rollerRepair,
    small("Монтаж на външен перваз", "на метър", "", SILL_INSTALL_PER_METER),
    small("Капачки за PVC перваз", "комплект", "", inPage("капачки за PVC перваз е")),
    small("Зарязване под 45°", "", "", inPage("Рязане под 45°:")),
    small("Сваляне и монтаж на стъклопакет", "до 1,5 м²", "", install.glassSmall),
    small("Сваляне и монтаж на стъклопакет", "над 1,5 м²", "", install.glassLarge),
    small("Качване по стълби, двоен стъклопакет", "на етаж", "", install.liftDouble),
    small("Качване по стълби, троен стъклопакет", "на етаж", "", install.liftTriple),
    small("Надбавка бяло/Ка 24 мм", "", "", number(PVC_GLAZING_SURCHARGES[0].value)),
    small("Надбавка 4 сезона/бяло 24 мм", "", "", number(PVC_GLAZING_SURCHARGES[1].value)),
    small("Надбавка 4 сезона/бяло/Ка 32 мм", "", "", number(PVC_GLAZING_SURCHARGES[2].value)),
    small("Двуосов механизъм", "крило до 900 мм", "", number(PVC_TWO_WAY_MECHANISM)),
    small("Перваз (перо) за ал. врата 28 мм", "", "бял", trim[0]),
    small("Перваз (перо) за ал. врата 28 мм", "", "цветен", trim[1]),
    small("Перваз (перо) за ал. врата 50 мм", "", "бял", trim[2]),
    small("Перваз (перо) за ал. врата 50 мм", "", "цветен", trim[3]),
    small("WC патрон", "", "", trim[4]),
    small("Транспорт извън София", "", "", number(TRANSPORT_FINAL.perKm)),
    ["Щори", "Вътрешни щори 25 мм", "", "бели", blinds.white],
    ["Щори", "Вътрешни щори 25 мм", "", "дървесен цвят", blinds.colored],
    ["Щори", "Монтаж на щора", "", "", install.netOrBlind],
  ];
}

test("всяка цена в сайта е равна на одобрената таблица", () => {
  // Прозорците 2050 × 1350 са три вида с еднакъв размер, затова видът им се пази от реда, а не от името.
  const key = ([group, item, size, variant, price]: Row) => [group, group === "PVC прозорци" ? "" : item, size, variant, price].join(" | ");
  const windowsOnly = (list: Row[]) => list.filter((r) => r[0] === "PVC прозорци").map(key);
  const site = sitePrices();
  assert.deepEqual(windowsOnly(site), windowsOnly(rows));
  assert.deepEqual(site.map(key).sort(), rows.map(key).sort());
  console.log(`Цени: ${site.length} от ${rows.length} са равни на одобрените`);
});

test("двете необичайни цени са точно както ги потвърди фирмата", () => {
  const find = (card: SplitPriceCard | undefined, label: string) => card?.color.find((e) => e.label === label)?.price;
  assert.equal(find(ALUMINUM_DOOR_PRICE_CARDS.find((c) => c.size === "1000 x 2000"), "с матирано стъкло"), "313 €");
  assert.equal(find(FOUR_PANEL_SLIDING_PRICE_CARDS.find((c) => c.size === "3000 x 2000"), "с термопанел"), "1174 €");
});

test("первазите на картите са колкото добавя калкулаторът за дограма", () => {
  for (const { id, diagram: d, accessories } of PVC_PRICING_CARDS) {
    if (accessories[0].value === "няма") continue;
    const width = d.shape === "l-shape" ? d.widthMm - d.doorWidthMm : (d.diagramDimWidthMm ?? d.widthMm);
    const form = emptyWindow();
    form.width = String(width);
    form.height = "1400";
    form.sills.internal.id = "200";
    form.sills.external.id = "200";
    const b = priceWindow(form)?.breakdown;
    assert.deepEqual([accessories[0].value, accessories[1].value], [`${b?.internalSill} €`, `${b?.externalSill} €`], id);
  }
});
