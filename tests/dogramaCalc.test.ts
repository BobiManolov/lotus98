/**
 * Сравнява формулите с резултати, снети от стария калкулатор на 26.12.2026 (само вход и крайни числа).
 * Сравнението е с изключени поправки (OFF); поправките от src/content/dogramaFixes.ts се проверяват отделно.
 * С включени поправки сметките се сравняват и с версия v_1009 на собственика от 27.12.2026.
 * Ползва замразено копие на цените, затова промяна в src/content/dogramaPrices.ts не чупи теста.
 * Пускане: npm test
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DOGRAMA_FIXES, type DogramaFixes } from "@/content/dogramaFixes";
import { DOGRAMA_PRICES, type DogramaPrices } from "@/content/dogramaPrices";
import {
  calcDograma,
  calcExtras,
  calcOfferTotals,
  type DogramaInput,
  type ExtrasInput,
  type TransportInput,
} from "@/lib/dogramaCalc";

type Expected = { total: number; p50: number; p100: number; raw: number | null };
type Cases = {
  dogramaDefaults: Partial<DogramaInput>;
  extrasDefaults: ExtrasInput;
  dograma: { tag: string; input: Partial<DogramaInput>; expected: Expected & { b: number[] | null } }[];
  extras: { input: Partial<ExtrasInput>; expected: (Expected & { install: number }) | null }[];
  offers: { input: { items: number[]; transport: TransportInput }; expected: { p50: number; p100: number } }[];
};

const load = <T,>(name: string): T => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8"));
const cases = load<Cases>("dogramaCases.json");
/** expected: обща цена, при 50% и при 100% аванс. */
const v1009 = load<{ dograma: { input: Partial<DogramaInput>; expected: [number, number, number] }[] }>("dogramaCasesV1009.json");
const prices = load<DogramaPrices>("dogramaPrices.snapshot.json");

const OFF: DogramaFixes = {
  chargeSnapper: false,
  irregularGlassOnce: false,
  singleRailInstallOnce: false,
  tripleRailBlindsPerWing: false,
  noTripleInstallWithoutInstall: false,
  liftByFloorNumber: false,
  noNetInstallWithoutInstall: false,
  tripleInstallByShare: false,
  singleRailBlindsByWings: false,
  chargeWingOnlyHardware: false,
  smallOfferToOneEuro: false,
};
const ON = Object.fromEntries(Object.keys(OFF).map((key) => [key, true])) as DogramaFixes;
const full = (input: Partial<DogramaInput>) => ({ ...cases.dogramaDefaults, ...input }) as DogramaInput;

function report(kind: string, total: number, differences: string[]) {
  console.log(`${kind}: ${total - differences.length} от ${total} съвпадат`);
  assert.deepEqual(differences.slice(0, 20), [], `${differences.length} разлики`);
}

test("дограма: цени и разбивка като в стария калкулатор", () => {
  const differences: string[] = [];
  cases.dograma.forEach(({ tag, input, expected }, i) => {
    const r = calcDograma(prices, OFF, full(input));
    const same =
      r !== null &&
      r.grossRounded === expected.total &&
      r.price50 === expected.p50 &&
      r.price100 === expected.p100 &&
      (expected.raw === null || Math.abs(r.gross - expected.raw) < 1e-6) &&
      (expected.b === null || JSON.stringify(Object.values(r.breakdown ?? {})) === JSON.stringify(expected.b));
    if (!same) differences.push(`№${i} ${tag} ${JSON.stringify(input)}\n  стар ${JSON.stringify(expected)}\n  нов ${JSON.stringify(r)}`);
  });
  report("Дограма", cases.dograma.length, differences);
});

test("добавки: цени и монтаж като в стария калкулатор", () => {
  const differences: string[] = [];
  cases.extras.forEach(({ input, expected }, i) => {
    const r = calcExtras(prices, OFF, { ...cases.extrasDefaults, ...input });
    const same =
      expected === null || r === null
        ? expected === r
        : r.grossRounded === expected.total &&
          r.price50 === expected.p50 &&
          r.price100 === expected.p100 &&
          r.install100 === expected.install &&
          Math.abs(r.gross - (expected.raw ?? 0)) < 1e-6;
    if (!same) differences.push(`№${i} ${JSON.stringify(input)}\n  стар ${JSON.stringify(expected)}\n  нов ${JSON.stringify(r)}`);
  });
  report("Добавки", cases.extras.length, differences);
});

test("оферта: сбор, транспорт и закръгляне до 10 € като в стария калкулатор", () => {
  const differences: string[] = [];
  cases.offers.forEach(({ input, expected }, i) => {
    const r = calcOfferTotals(prices, OFF, input.items.map((grossRounded) => ({ grossRounded })), input.transport);
    if (r.price50 !== expected.p50 || r.price100 !== expected.p100) {
      differences.push(`№${i} ${JSON.stringify(input)}\n  стар ${JSON.stringify(expected)}\n  нов ${JSON.stringify(r)}`);
    }
  });
  report("Оферти", cases.offers.length, differences);
});

test("с поправките: същите цени като във версия v_1009", () => {
  const differences: string[] = [];
  v1009.dograma.forEach(({ input, expected }, i) => {
    const r = calcDograma(prices, ON, full(input));
    const actual = r && [r.grossRounded, r.price50, r.price100];
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      differences.push(`№${i} ${JSON.stringify(input)}\n  v_1009 ${JSON.stringify(expected)}\n  сайт ${JSON.stringify(actual)}`);
    }
  });
  report("Версия v_1009", v1009.dograma.length, differences);
});

test("поправките променят само случаите, за които са", () => {
  const hasNets = (i: DogramaInput) => i.wings.some((w) => w.net);
  const applies: Record<Exclude<keyof DogramaFixes, "liftByFloorNumber" | "smallOfferToOneEuro">, (i: DogramaInput) => boolean> = {
    chargeSnapper: (i) => i.snappers > 0 && i.frameCount > 0,
    irregularGlassOnce: (i) => i.angles > 0 && i.frameCount > 1,
    singleRailInstallOnce: (i) => i.product === "alSlidingSingle" && i.frameCount > 1,
    tripleRailBlindsPerWing: (i) => i.product === "alSlidingTriple" && i.blinds !== "none",
    noTripleInstallWithoutInstall: (i) => !i.install,
    noNetInstallWithoutInstall: (i) => !i.install && i.frameCount > 0 && (hasNets(i) || i.blinds !== "none"),
    tripleInstallByShare: (i) => i.glassPercent < 100,
    singleRailBlindsByWings: (i) => i.product === "alSlidingSingle" && i.blinds !== "none",
    chargeWingOnlyHardware: (i) => i.frameCount === 0,
  };
  for (const key of Object.keys(applies) as (keyof typeof applies)[]) {
    let changed = 0;
    for (const { input } of [...cases.dograma, ...v1009.dograma]) {
      const i = full(input);
      const before = calcDograma(prices, OFF, i);
      const after = calcDograma(prices, { ...OFF, [key]: true }, i);
      if (before?.gross === after?.gross) continue;
      changed++;
      assert.ok(applies[key](i), `${key} промени чужд случай: ${JSON.stringify(input)}`);
    }
    assert.ok(changed > 0, `${key} не промени нищо`);
  }
});

/** Сборът преди процентите за аванс, с избрани поправки. */
const gross = (fixes: DogramaFixes, input: Partial<DogramaInput>) => calcDograma(prices, fixes, full(input))?.gross ?? 0;
const near = (actual: number, expected: number, message?: string) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${message ?? ""} получено ${actual}, очаквано ${expected}`);
const advance = (1 - prices.advance.at50 / 100) * (1 - prices.advance.at100 / 100);

test("в сайта са включени всички поправки, а качването по етажи е като в калкулатора на фирмата", () => {
  assert.deepEqual(DOGRAMA_FIXES, { ...ON, liftByFloorNumber: false });
});

test("шнаперът се начислява на брой и на каса", () => {
  const input = { product: "vivaplast", frameCount: 3 } as const;
  near(gross(ON, { ...input, snappers: 2 }) - gross(ON, input), 2 * 3 * prices.hardware.pvcSnapper);
});

test("N еднакви изделия струват точно N пъти по едно", () => {
  // Без поправките не важи за неправилна форма и за единична релса.
  for (const { tag, input } of cases.dograma) {
    const { frameCount } = full(input);
    if (frameCount > 1) near(gross(ON, input), frameCount * gross(ON, { ...input, frameCount: 1 }), tag);
  }
});

test("щорите при тройна релса се броят по крилата", () => {
  const input = {
    product: "alSlidingTriple",
    width: 3000,
    height: 2200,
    dividers: [],
    wings: [{ width: 975, height: 2124, count: 3, tilt: 0, net: null }],
  } as const satisfies Partial<DogramaInput>;
  const blinds = (product: "alSlidingTriple" | "alSlidingDouble") =>
    gross(ON, { ...input, product, blinds: "white" }) - gross(ON, { ...input, product });
  near(blinds("alSlidingTriple"), blinds("alSlidingDouble"));
  // Три щори вместо една: с две монтирания повече.
  near(
    gross(ON, { ...input, blinds: "white" }) - gross(OFF, { ...input, blinds: "white" }),
    (2 * prices.install.netOrBlind) / advance,
  );
});

test("троен стъклопакет без монтаж няма добавка за монтаж", () => {
  const input = { product: "aluplast", width: 2000, height: 1500, glass: "4s-bw-ka-32" } as const;
  near(gross(OFF, { ...input, install: false }) - gross(ON, { ...input, install: false }), 3 * prices.install.tripleGlassPerSqm);
  near(gross(OFF, { ...input, install: true }), gross(ON, { ...input, install: true }), "с монтаж не се променя:");
});

test("качване по етажи: в сайта се броят етажите над първия", () => {
  const glass = { id: "bw-bw-24", argon: false, pvcSpacer: false, floor: 1, rows: [{ width: 1000, height: 1500, count: 1 }] };
  /** Колко от крайната цена е качването до този етаж. */
  const lift = (fixes: DogramaFixes, id: string, floor: number) => {
    const at = (f: number) => calcExtras(prices, fixes, { ...cases.extrasDefaults, install: true, glass: { ...glass, id, floor: f } })?.gross ?? 0;
    return (at(floor) - at(1)) * advance;
  };
  // Примерът в „Цени“: 1,5 м² до 4-ти етаж = 1,5 × 3 × 3 = 13,50 €. С поправката се броеше и първият етаж (18 €).
  near(lift(DOGRAMA_FIXES, "bw-bw-24", 4), 13.5);
  near(lift(ON, "bw-bw-24", 4), 18);
  near(lift(DOGRAMA_FIXES, "bw-bw-24", 2), 1.5 * 3);
  near(lift(DOGRAMA_FIXES, "4s-bw-ka-32", 4), 1.5 * 6 * 3);
});

test("качването по етажи променя само стъклата с монтаж над първия етаж", () => {
  let changed = 0;
  for (const { input } of cases.extras) {
    const i = { ...cases.extrasDefaults, ...input };
    const before = calcExtras(prices, OFF, i);
    const after = calcExtras(prices, { ...OFF, liftByFloorNumber: true }, i);
    if (before?.gross === after?.gross) continue;
    changed++;
    assert.ok(i.install && i.glass && i.glass.floor > 1, JSON.stringify(input));
  }
  assert.ok(changed > 0);
});

test("малка поръчка се закръглява до 1 €, останалите – до 10 €", () => {
  const free = { place: "free", city: "", km: 0, trips: 2 } as const;
  const total = (fixes: DogramaFixes, grossRounded: number) => calcOfferTotals(prices, fixes, [{ grossRounded }], free).price100;
  assert.equal(total(OFF, 3), 0);
  assert.equal(total(ON, 3), 3);
  assert.equal(total(ON, 99), Math.round(99 * advance));
  assert.equal(total(ON, 100), total(OFF, 100));
});

test("бележка: сменени ли са цените", () => {
  const samePrices = JSON.stringify(DOGRAMA_PRICES) === JSON.stringify({ ...prices, updated: undefined });
  console.log(samePrices ? "Цените в сайта са същите като при сравнението." : "Цените в сайта са сменени след сравнението.");
});
