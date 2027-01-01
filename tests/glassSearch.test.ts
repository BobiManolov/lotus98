/** Търсенето в ценовата листа за стъклопакети. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTRA_FEES, GLASS_ABBREVIATIONS, GLASS_GROUPS } from "@/content/staklopaketi";
import { searchGlass } from "@/lib/glassSearch";

const names = (query: string) => searchGlass(GLASS_GROUPS, query).flatMap((g) => g.rows.map((r) => r.name));
/** Стъклата в пакета: „24 мм Б4/КА4мм“ → ["Б4", "КА4мм"]. */
const panes = (name: string) => name.replace(/^44 мм\/42мм /, "").replace(/^\d+ мм /, "").split("/");
const ALL = GLASS_GROUPS.flatMap((g) => g.rows.map((r) => r.name));

test("търси се с думи, а не само със съкращенията", () => {
  assert.ok(names("двоен").length > 50 && names("двоен").every((n) => panes(n).length === 2));
  assert.ok(names("троен").length > 50 && names("троен").every((n) => panes(n).length === 3));
  assert.equal(names("двоен").length + names("троен").length + GLASS_GROUPS[0].rows.length, ALL.length);
  assert.ok(names("бяло").length > 50 && names("бяло").every((n) => panes(n).some((p) => /^Б(?!ронз)/.test(p))));
  assert.ok(names("матирано").length > 20 && names("матирано").every((n) => /мат/i.test(n)));
  assert.ok(names("4 сезона").length > 50 && names("4 сезона").every((n) => /4с/i.test(n)));
  assert.ok(names("4 сезона").includes("30 мм Мат4/4С4мм"), "и съкратеното 4С");
});

test("дебелина и съкращения заедно", () => {
  assert.deepEqual(names("24 мм Б4/Б4"), ["24 мм Б4/Б4мм"]);
  assert.deepEqual(names("24mm b4/b4"), ["24 мм Б4/Б4мм"]);
  assert.ok(names("двоен 24 матирано").length > 3 && names("двоен 24 матирано").every((n) => n.startsWith("24 мм") && /мат/i.test(n)));
  assert.ok(names("4 сезона/бяло").length > 5);
  assert.ok(names("делта 2").includes("20 мм Огл4/Д24"));
  assert.deepEqual(names("няма такова"), []);
  assert.deepEqual(names("  "), ALL);
});

test("обяснени са само съкращения, които ги има на страницата", () => {
  const page = [...ALL, ...EXTRA_FEES.map((f) => f.description)].join("\n");
  for (const { short } of GLASS_ABBREVIATIONS) assert.ok(page.includes(short), short);
});
