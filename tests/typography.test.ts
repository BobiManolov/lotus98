import assert from "node:assert/strict";
import { test } from "node:test";
import { keepTogether, keepTogetherChildren } from "@/lib/typography";

const show = (value: unknown) => JSON.stringify(value).replaceAll("\u00a0", "_");

test("числото и мярката остават на един ред", () => {
  assert.equal(show(keepTogether("от 1000 мм до 30 км и 3,20 м², 1998 г. и 260 €")), '"от 1000_мм до 30_км и 3,20_м², 1998_г. и 260_€"');
  assert.equal(show(keepTogether("бл. 128, вх. В, ет. 2, ап. 29")), '"бл._128, вх._В, ет._2, ап._29"');
  assert.equal(show(keepTogether("тел. 0894 724 164, 10 000+ проекта, 700 × 2000 мм")), '"тел. 0894_724_164, 10_000+ проекта, 700_×_2000_мм"');
});

test("обикновените думи след число се пренасят свободно", () => {
  for (const text of ["1998 година", "2 метра", "5 мостри", "до 20 работни дни", "през 2008 гостите"]) {
    assert.equal(keepTogether(text), text);
  }
});

test("число и мярка в отделни парчета също се събират", () => {
  assert.equal(show(keepTogetherChildren([20, " €/бр. за 2 броя"])), '[20,"_€/бр. за 2 броя"]');
  assert.equal(show(keepTogetherChildren(["Цена", " € "])), '["Цена"," € "]');
});
