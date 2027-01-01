/**
 * Търсене в ценовата листа за стъклопакети. Имената в нея са съкратени („24 мм Б4/КА4мм“),
 * а клиентът пише с думи: „двоен 24“, „матирано“, „4 сезона“.
 */
import type { GlassGroup, GlassRow } from "@/content/staklopaketi";

/** Латински букви, които на клавиатурата и на вид се бъркат с нашите: „B4“, „24 mm“. */
const LATIN: Record<string, string> = { a: "а", b: "б", c: "с", d: "д", e: "е", k: "к", m: "м", o: "о", p: "р", t: "т", x: "х" };
const normalize = (text: string) => text.toLowerCase().replace(/[a-z]/g, (letter) => LATIN[letter] ?? letter);
const squeeze = (text: string) => normalize(text).replace(/\s/g, "");

/** Как започва съкращението в името → думите, с които се търси. Първата е основната. */
const PANES: readonly [RegExp, string][] = [
  [/^б(?!ронз)/, "бяло бял бяла бели"],
  [/^ка/, "ка нискоемисионно"],
  [/^4с/, "4сезона 4 сезона"],
  [/^д/, "делта2 делта 2"],
  [/^огл/, "огледало огледална огледални"],
  [/^мат/, "матирано матиран матирани мат"],
  [/^зел/, "зелено зелен"],
  [/^бронз/, "бронз"],
];
const COUNT_WORDS = ["", "единично единичен единични стъкло", "двоен двойно двойни стъклопакет стп", "троен тройно тройни стъклопакет стп"];

type Index = { name: string; panes: string; reversed: string; words: string[] };

function indexOf(row: GlassRow): Index {
  const name = squeeze(row.name);
  // „24мм“ или „44мм/42мм“ в началото е дебелината на целия пакет. При единичните стъкла тя е накрая.
  const thickness = name.match(/^(\d+мм\/?)+(?=.)/)?.[0] ?? "";
  const panes = name.slice(thickness.length).split("/");
  const paneWords = panes.map((pane) => PANES.find(([start]) => start.test(pane))?.[1] ?? pane);
  const main = paneWords.map((words) => words.split(" ")[0]);
  const millimetres = (thickness || (panes.length === 1 ? name : "")).match(/\d+(?=мм)/g) ?? [];
  return {
    name,
    panes: main.join("/"),
    reversed: [...main].reverse().join("/"),
    words: [...panes, ...paneWords.join(" ").split(" "), ...COUNT_WORDS[Math.min(panes.length, 3)].split(" "), ...millimetres.flatMap((n) => [n, `${n}мм`]), "мм"],
  };
}

const cache = new Map<GlassRow, Index>();
function cached(row: GlassRow): Index {
  let index = cache.get(row);
  if (!index) cache.set(row, (index = indexOf(row)));
  return index;
}

export function matchesGlass(row: GlassRow, query: string): boolean {
  const { name, panes, reversed, words } = cached(row);
  if (name.includes(squeeze(query))) return true;
  const parts = normalize(query).replace(/\s*\/\s*/g, "/").split(/[\s,]+/).filter(Boolean);
  return parts.every((part) =>
    part.includes("/") ? [name, panes, reversed].some((text) => text.includes(part)) : words.some((word) => word.startsWith(part)),
  );
}

/** Групите с намерените редове, без празните. Празно търсене връща всичко. */
export const searchGlass = (groups: readonly GlassGroup[], query: string): GlassGroup[] =>
  query.trim() ? groups.map((g) => ({ ...g, rows: g.rows.filter((r) => matchesGlass(r, query)) })).filter((g) => g.rows.length) : [...groups];
