/**
 * Сравнява формулите с резултати, снети от стария калкулатор на 26.12.2026 (само вход и крайни числа).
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
const prices = load<DogramaPrices>("dogramaPrices.snapshot.json");

const OFF: DogramaFixes = {
  chargeSnapper: false,
  irregularGlassOnce: false,
  singleRailInstallOnce: false,
  tripleRailBlindsPerWing: false,
  noTripleInstallWithoutInstall: false,
};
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
    const r = calcExtras(prices, { ...cases.extrasDefaults, ...input });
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
    const r = calcOfferTotals(prices, input.items.map((grossRounded) => ({ grossRounded })), input.transport);
    if (r.price50 !== expected.p50 || r.price100 !== expected.p100) {
      differences.push(`№${i} ${JSON.stringify(input)}\n  стар ${JSON.stringify(expected)}\n  нов ${JSON.stringify(r)}`);
    }
  });
  report("Оферти", cases.offers.length, differences);
});

test("поправките променят само случаите, за които са", () => {
  const applies: Record<keyof DogramaFixes, (i: DogramaInput) => boolean> = {
    chargeSnapper: (i) => i.snappers > 0 && i.frameCount > 0,
    irregularGlassOnce: (i) => i.angles > 0 && i.frameCount > 1,
    singleRailInstallOnce: (i) => i.product === "alSlidingSingle" && i.frameCount > 1,
    tripleRailBlindsPerWing: (i) => i.product === "alSlidingTriple" && i.blinds !== "none",
    noTripleInstallWithoutInstall: (i) => !i.install,
  };
  for (const key of Object.keys(OFF) as (keyof DogramaFixes)[]) {
    let changed = 0;
    for (const { input } of cases.dograma) {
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

test("бележка: включени поправки и сменени цени", () => {
  const on = Object.entries(DOGRAMA_FIXES).filter(([, v]) => v).map(([k]) => k);
  console.log(on.length ? `Включени поправки в сайта: ${on.join(", ")}` : "Всички поправки в сайта са изключени (1:1 със стария).");
  const samePrices = JSON.stringify(DOGRAMA_PRICES) === JSON.stringify(prices);
  console.log(samePrices ? "Цените в сайта са същите като при сравнението." : "Цените в сайта са сменени след сравнението.");
});
