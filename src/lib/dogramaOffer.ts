/**
 * Офертата от калкулатора: позиции, транспорт и общ „документ“, от който се правят
 * екранът, печатът, PDF файлът, текстът за копиране и съобщението в „Контакти“.
 */
import { DOGRAMA_FIXES } from "@/content/dogramaFixes";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import {
  ADAPTER_LABELS,
  COLOR_LABELS,
  CYLINDER_LABELS,
  DEMOLITION_OFFER,
  DOGRAMA_DISCLAIMER,
  DOOR_TRIM_LABELS,
  FRAME_PROFILE_LABELS,
  NET_LABELS,
  NO_GLASS_LABEL,
  PANEL_LABEL,
  PANEL_MIRROR_LABEL,
  PRODUCT_LABELS,
  SILL_LABELS,
  THRESHOLD_LABELS,
} from "@/content/dogramaTexts";
import { BIG_WING_NOTE } from "@/content/dogramaLimits";
import { CONTACTS, LEAD_TIME, SERVICE_RADIUS_KM, VISIT, WARRANTY } from "@/content/site";
import {
  calcDograma,
  calcExtras,
  calcOfferTotals,
  finalAmount,
  GLASS_NONE,
  GLASS_PANEL,
  GLASS_PANEL_MIRROR,
  transportGross,
  type Breakdown,
  type DogramaResult,
  type ExtrasResult,
  type GlassId,
  type NetInput,
  type SizeRow,
  type TransportInput,
  type TransportPlace,
} from "@/lib/dogramaCalc";
import {
  extrasToInput,
  hasBigWing,
  num,
  windowToInput,
  type ExtrasForm,
  type SillKey,
  type WindowForm,
} from "@/lib/dogramaForm";

export type OfferItem =
  | { id: string; kind: "window"; form: WindowForm }
  | { id: string; kind: "extras"; form: ExtrasForm };

/** trips: празно = колкото курса са нужни, иначе броят, който клиентът е избрал. */
export type TransportForm = { place: TransportPlace; city: string; km: string; trips: string };
export type ClientForm = { name: string; contact: string; address: string };
export type Offer = { number: string; items: OfferItem[]; client: ClientForm; transport: TransportForm };

export const emptyOffer = (): Offer => ({
  number: "",
  items: [],
  client: { name: "", contact: "", address: "" },
  transport: { place: "free", city: "", km: "", trips: "" },
});

/** Има ли останали данни от предишна оферта, дори да няма изделия. */
export const hasDetails = ({ number, client, transport }: Offer) =>
  Boolean(number || client.name || client.contact || client.address || transport.city || transport.km);

const pad = (n: number) => String(n).padStart(2, "0");
/** Без 0, O, 1, I и L – бъркат се, когато номерът се диктува по телефона. */
const CODE_LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 4;
/**
 * Дата, час и кратък случаен код: две оферти от една и съща минута имат различни номера.
 * Прави се веднъж и се пази в офертата, затова PDF файлът и печатът винаги са с един и същ номер.
 */
export function newOfferNumber(now: Date): string {
  const code = Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join("");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}-${code}`;
}
export const newItemId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const priceWindow = (form: WindowForm): DogramaResult | null =>
  calcDograma(DOGRAMA_PRICES, DOGRAMA_FIXES, windowToInput(form));
export const priceExtras = (form: ExtrasForm): ExtrasResult | null => 
  calcExtras(DOGRAMA_PRICES, DOGRAMA_FIXES, extrasToInput(form));
export const priceItem = (item: OfferItem) => (item.kind === "window" ? priceWindow(item.form) : priceExtras(item.form));

export const euro = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0€`;
const decimal = (n: number, digits: number) => n.toFixed(digits).replace(".", ",");
/** До един знак след запетаята и без излишна нула: 30, 30,5. */
const short = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const mm = (n: number) => String(Math.round(n));

// ── Транспорт ────────────────────────────────────────────────────────────────

/** Има ли в позицията нещо, което наистина монтираме. */
const hasInstall = (item: OfferItem) => (item.kind === "window" ? item.form.install : extrasToInput(item.form).install);

/** Безплатно в София е само при дограма с монтаж; щом се монтират само добавки, доставката е задължителна, каквото и друго да има в офертата. */
export function transportPlaces(items: OfferItem[]): TransportPlace[] {
  if (items.some((i) => i.kind === "window" && i.form.install)) return ["free", "outside"];
  return items.some(hasInstall) ? ["measure", "delivery", "outside"] : ["none", "sizes", "measure", "delivery", "outside"];
}
/**
 * С монтаж извън София са 2 курса: вземане на размери и монтаж. Без монтаж е 1 – само доставка;
 * ако клиентът иска и вземане на размери, сам избира 2. В София двете услуги се избират отделно.
 */
export function minTrips(place: TransportPlace, items: OfferItem[]): number {
  if (place === "delivery" || place === "sizes") return 1;
  return place === "outside" && !items.some(hasInstall) ? 1 : 2;
}
export const MAX_TRIPS = 5;

/** Какво се върши с курсовете извън София. */
export function tripsPurpose(trips: number, items: OfferItem[]): string {
  if (trips === 1) return "само доставка";
  if (trips > 2) return "";
  return items.some(hasInstall) ? "вземане на размери и монтаж" : "вземане на размери и доставка";
}

/** По-далеч от SERVICE_RADIUS_KM няма обща цена – клиентът се обажда. */
export const isTooFar = (t: TransportInput) => t.place === "outside" && t.km > SERVICE_RADIUS_KM;
export const FAR = {
  text: `Работим до ${SERVICE_RADIUS_KM} км от София. За по-далечен обект се обадете на`,
  phone: CONTACTS.officeLozenets.phones[0],
};
export const FAR_NOTE = `${FAR.text} ${FAR.phone}.`;

export function effectiveTransport(offer: Offer): TransportInput {
  const places = transportPlaces(offer.items);
  const place = places.includes(offer.transport.place) ? offer.transport.place : places[0];
  return {
    place,
    city: offer.transport.city.trim(),
    km: num(offer.transport.km),
    trips: Math.min(MAX_TRIPS, Math.max(minTrips(place, offer.items), Math.floor(num(offer.transport.trips)))),
  };
}

/** Цена на един курс или километър, каквато я плаща клиентът при 100% аванс. */
const finalPrice = (gross: number) => finalAmount(DOGRAMA_PRICES, gross);
export const TRANSPORT_FINAL = {
  perKm: `${decimal(finalPrice(DOGRAMA_PRICES.transport.perKm), 2)}\u00a0€/км`,
  delivery: euro(Math.round(finalPrice(DOGRAMA_PRICES.transport.sofiaDelivery))),
  measure: euro(Math.round(finalPrice(DOGRAMA_PRICES.transport.sofiaMeasureAndDelivery))),
};

export const tripsText = (n: number) => (n === 1 ? "1 курс" : `${n} курса`);

function transportLine(t: TransportInput, price100: number, items: OfferItem[]): { label: string; value: string } {
  switch (t.place) {
    case "free":
      return { label: "Транспорт в София", value: "безплатно" };
    case "none":
      return { label: "Без вземане на размери и доставка", value: "–" };
    case "sizes":
      return { label: `Вземане на размери в София, ${tripsText(t.trips)}`, value: euro(price100) };
    case "delivery":
      return { label: `Доставка в София, ${tripsText(t.trips)}`, value: euro(price100) };
    case "measure":
      return { label: `Вземане на размери и доставка в София, ${tripsText(t.trips)}`, value: euro(price100) };
    case "outside": {
      const label = `Транспорт извън София${t.city ? `, ${t.city}` : ""}`;
      if (!t.km) return { label, value: "не е сметнат, няма километри" };
      if (isTooFar(t)) return { label: `${label}: ${short(t.km)} км`, value: "не е сметнат" };
      const purpose = tripsPurpose(t.trips, items);
      return { label: `${label}: ${short(t.km)} км × ${tripsText(t.trips)}${purpose ? ` (${purpose})` : ""}`, value: euro(price100) };
    }
  }
}

// ── Описания ─────────────────────────────────────────────────────────────────

export function glassLabel(id: GlassId): string {
  if (id === GLASS_NONE) return NO_GLASS_LABEL;
  if (id === GLASS_PANEL) return PANEL_LABEL;
  if (id === GLASS_PANEL_MIRROR) return PANEL_MIRROR_LABEL;
  return DOGRAMA_PRICES.glass.find((g) => g.id === id)?.label ?? id;
}

const sillName = (key: SillKey, id: string) =>
  key === "canopy"
    ? DOGRAMA_PRICES.sills.canopy.find((s) => s.id === id)?.label ?? ""
    : `${SILL_LABELS[key]}: ${DOGRAMA_PRICES.sills[key].find((s) => s.id === id)?.label ?? ""}`;

function netText(net: NetInput): string {
  const extras = [
    net.springHinges && "напрегнати панти",
    net.frame25 && "каса 25/17 мм",
    net.frame40 && "каса 40/20 мм",
  ].filter(Boolean);
  return `${NET_LABELS[net.type]}, ${net.count} бр.${extras.length ? ` (${extras.join(", ")})` : ""}`;
}
const rowsText = (rows: SizeRow[]) => rows.map((r) => `${mm(r.width)} × ${mm(r.height)} мм, ${r.count} бр.`).join("; ");
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

type Description = { title: string; lines: string[] };

function describeWindow(form: WindowForm): Description {
  const i = windowToInput(form);
  const lines: string[] = [];
  const size = i.frameCount ? `${mm(i.width)} × ${mm(i.height)} мм, ${i.frameCount} бр.` : "Само крило, без рамка";
  lines.push(`${size} · Цвят: ${lower(COLOR_LABELS[i.color])}`);
  if (i.frameCount > 1) lines.push(`Описанието е за едно изделие, цената е за всички ${i.frameCount}.`);

  const glass =
    i.glassPercent < 100
      ? `${glassLabel(i.glass)} (${short(i.glassPercent)}%) + ${glassLabel(i.glass2)} (${short(100 - i.glassPercent)}%)`
      : glassLabel(i.glass);
  lines.push(`Стъкло: ${[glass, i.argon && "с аргон", i.pvcSpacer && "с PVC дистанционер"].filter(Boolean).join(", ")}`);

  if (i.wings.length) {
    lines.push(
      `Крила: ${i.wings
        .map((w) => `${mm(w.width)} × ${mm(w.height)} мм, ${w.count} бр.${w.tilt ? ` (двуосови: ${w.tilt})` : ""}`)
        .join("; ")}`,
    );
  } else if (i.frameCount) {
    lines.push("Не се отваря");
  }
  if (hasBigWing(form)) lines.push(BIG_WING_NOTE);
  if (i.dividers.length) {
    lines.push(`Делители: ${i.dividers.map((d) => `${mm(d.length)} мм, ${d.count} бр.`).join("; ")}`);
  }

  const details: string[] = [];
  if (i.product === "alDoor") {
    details.push(THRESHOLD_LABELS[i.threshold], CYLINDER_LABELS[i.cylinder]);
    if (i.doorTrim !== "none") details.push(DOOR_TRIM_LABELS[i.doorTrim]);
  }
  if ((i.product === "alDoor" || i.product === "alWindow") && i.color === "white") {
    details.push(FRAME_PROFILE_LABELS[i.frameProfile]);
  }
  if (i.snappers) details.push(`Шнапер с дръжка: ${i.snappers} бр.`);
  if (i.angles) details.push(`Ъгли, различни от 90°: ${i.angles} бр., стъкла с неправилна форма: ${i.irregularPanes} бр.`);
  if (details.length) lines.push(details.join(" · "));

  // При крила с различни размери се казва за кое от тях е комарникът.
  const nets = i.wings.flatMap((w) =>
    w.net ? [`${netText(w.net)}${i.wings.length > 1 ? ` за крило ${mm(w.width)} × ${mm(w.height)} мм` : ""}`] : [],
  );
  if (nets.length) lines.push(`Комарници: ${nets.join("; ")}`);
  if (i.blinds !== "none") lines.push(`Вътрешни щори: ${i.blinds === "white" ? "бели" : "цветни"}`);

  const sills = (["internal", "external", "canopy"] as const).flatMap((key) => {
    const s = i.sills[key];
    return s ? [`${sillName(key, s.id)}, ${mm(Math.max(0, i.width + s.offset))} мм`] : [];
  });
  if (sills.length) lines.push(sills.join("; "));
  const adapters = [
    i.adapters.straight && `за прав ъгъл ${mm(i.adapters.straight.length)} мм, ${i.adapters.straight.count} бр.`,
    i.adapters.free && `за произволен ъгъл ${mm(i.adapters.free.length)} мм, ${i.adapters.free.count} бр.`,
  ].filter(Boolean);
  if (adapters.length) lines.push(`Адаптори: ${adapters.join("; ")}`);

  lines.push(
    i.install
      ? `С монтаж, ${DEMOLITION_OFFER[i.demolition]}, ${i.disposal ? "с извозване на старата дограма" : "без извозване"}`
      : "Без монтаж",
  );
  if (form.notes.trim()) lines.push(`Бележка: ${form.notes.trim()}`);
  return { title: PRODUCT_LABELS[i.product], lines };
}

function describeExtras(form: ExtrasForm): Description {
  const i = extrasToInput(form);
  const names: string[] = [];
  const lines: string[] = [];
  const sills = (["internal", "external", "canopy"] as const).flatMap((key) => {
    const s = i.sills[key];
    return s ? [`${sillName(key, s.id)}, ${mm(s.length)} мм`] : [];
  });
  if (sills.length) {
    names.push("первази и козирки");
    lines.push(...sills);
  }
  if (i.adapter) {
    names.push("адаптори");
    lines.push(`Адаптор ${ADAPTER_LABELS[i.adapter.type]}: ${mm(i.adapter.length)} мм, ${i.adapter.count} бр.`);
  }
  if (i.net) {
    names.push("комарници");
    lines.push(`Комарник: ${netText(i.net)}, ${mm(i.net.width)} × ${mm(i.net.height)} мм`);
  }
  if (i.blinds) {
    names.push("вътрешни щори");
    lines.push(`Вътрешни щори: ${rowsText(i.blinds.rows)}`);
  }
  if (i.glass) {
    names.push("стъклопакети");
    lines.push(
      `Стъкло: ${[glassLabel(i.glass.id), i.glass.argon && "с аргон", i.glass.pvcSpacer && "с PVC дистанционер"]
        .filter(Boolean)
        .join(", ")}: ${rowsText(i.glass.rows)}`,
    );
    if (i.install && !i.notInstalled?.includes("glass")) lines.push(i.glass.floor > 1 ? `Качване до етаж ${i.glass.floor} без асансьор` : "Първи етаж или с асансьор");
  }
  lines.push(`Цвят: ${lower(COLOR_LABELS[i.color])} · ${i.install ? "С монтаж" : "Без монтаж"}`);
  if (i.install && i.notInstalled?.length) {
    lines.push(`Без монтаж остават: ${i.notInstalled.map((part) => (part === "glass" ? "стъклопакет" : lower(SILL_LABELS[part]))).join(", ")}`);
  }
  if (form.notes.trim()) lines.push(`Бележка: ${form.notes.trim()}`);
  const title = names.join(", ");
  return { title: title ? title.charAt(0).toUpperCase() + title.slice(1) : "Добавки", lines };
}

const BREAKDOWN_LABELS: Record<keyof Breakdown, string> = {
  dograma: "Дограма",
  internalSill: "Вътрешен перваз",
  externalSill: "Външен перваз",
  canopy: "Козирка",
  straightAdapter: "Адаптор за прав ъгъл",
  freeAdapter: "Адаптор за произволен ъгъл",
  install: "Монтаж",
  demolition: "Демонтаж",
  disposal: "Извозване",
  nets: "Комарници",
  blinds: "Щори",
  wcCylinder: "WC патрон",
  doorTrim: "Перваз на вратата",
  irregular: "Неправилна форма",
};
export function breakdownParts(b: Breakdown): { label: string; price: number }[] {
  return (Object.keys(BREAKDOWN_LABELS) as (keyof Breakdown)[])
    .filter((key) => b[key] > 0)
    .map((key) => {
      const installed = b.install > 0 && (key === "nets" || key === "blinds");
      return { label: `${BREAKDOWN_LABELS[key]}${installed ? " с монтаж" : ""}`, price: b[key] };
    });
}

// ── Документът ───────────────────────────────────────────────────────────────

export type OfferDocItem = Description & {
  id: string;
  kind: OfferItem["kind"];
  parts: string;
  price50: number;
  price100: number;
};
export type OfferDoc = {
  title: string;
  number: string;
  date: string;
  client: { label: string; value: string }[];
  items: OfferDocItem[];
  area: string | null;
  transport: { label: string; value: string };
  /** null = обектът е твърде далеч и вместо сума се показва FAR_NOTE. */
  total: { price50: number; price100: number } | null;
  conditions: { title: string; text: string }[];
};

export const ROUNDING_NOTE =
  "Общата сума се закръглява до 10 €, а при поръчка под 100 € – до 1 €, затова може малко да се различава от сбора на позициите.";

export function buildOfferDoc(offer: Offer, now: Date): OfferDoc {
  let area = 0;
  const priced: { grossRounded: number }[] = [];
  const items = offer.items.flatMap((item): OfferDocItem[] => {
    const price = priceItem(item);
    if (!price) return [];
    priced.push(price);
    let parts = "";
    if (item.kind === "window") {
      const i = windowToInput(item.form);
      area += (i.width / 1000) * (i.height / 1000) * i.frameCount;
      const b = (price as DogramaResult).breakdown;
      const list = b ? breakdownParts(b) : [];
      if (list.length > 1) parts = list.map((p) => `${p.label} ${euro(p.price)}`).join(" · ");
    } else {
      const { install100 } = price as ExtrasResult;
      if (install100 > 0) parts = `Изделие ${euro(price.price100 - install100)} · Монтаж ${euro(install100)}`;
    }
    const description = item.kind === "window" ? describeWindow(item.form) : describeExtras(item.form);
    return [{ id: item.id, kind: item.kind, ...description, parts, price50: price.price50, price100: price.price100 }];
  });

  const transport = effectiveTransport(offer);
  const totals = calcOfferTotals(DOGRAMA_PRICES, DOGRAMA_FIXES, priced, transport);
  const tooFar = isTooFar(transport);
  const { name, contact, address } = offer.client;
  return {
    title: "Ориентировъчна оферта",
    number: offer.number,
    date: `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} г.`,
    client: [
      { label: "Клиент", value: name.trim() },
      { label: "Телефон или имейл", value: contact.trim() },
      { label: "Адрес на обекта", value: address.trim() },
    ].filter((c) => c.value),
    items,
    area: area > 0 ? `${decimal(area, 2)} м²` : null,
    transport: transportLine(transport, totals.transport100, offer.items),
    total: tooFar ? null : { price50: totals.price50, price100: totals.price100 },
    conditions: [
      { title: "Цени", text: tooFar ? DOGRAMA_DISCLAIMER : `${DOGRAMA_DISCLAIMER} ${ROUNDING_NOTE}` },
      { title: "Срок за изработка", text: LEAD_TIME.sentence.replace(/^Срок за изработка: /, "") },
      { title: "Оглед", text: `${VISIT.free} ${VISIT.fee}` },
      { title: "Гаранция", text: WARRANTY.full },
    ],
  };
}

/** Има ли избран транспорт извън София без въведени километри. */
export const needsKilometers = (offer: Offer) => {
  const t = effectiveTransport(offer);
  return t.place === "outside" && transportGross(DOGRAMA_PRICES, t) === 0;
};

/** Обикновен текст – за копиране и за съобщението в „Контакти“. */
export function offerToText(doc: OfferDoc, { withClient }: { withClient: boolean }): string {
  const lines = [`${doc.title} № ${doc.number} от ${doc.date}`];
  if (withClient) lines.push(...doc.client.map((c) => `${c.label}: ${c.value}`));
  lines.push("");
  doc.items.forEach((item, i) => {
    lines.push(`${i + 1}. ${item.title}`, ...item.lines.map((l) => `   ${l}`));
    lines.push(`   При 100% аванс: ${euro(item.price100)}, при 50% аванс: ${euro(item.price50)}`, "");
  });
  lines.push(`${doc.transport.label}: ${doc.transport.value}`);
  if (doc.total) {
    lines.push(`Общо при 100% аванс: ${euro(doc.total.price100)}`);
    lines.push(`Общо при 50% аванс: ${euro(doc.total.price50)}`);
  } else {
    lines.push(FAR_NOTE);
  }
  lines.push("", DOGRAMA_DISCLAIMER);
  return lines.join("\n").replace(/\u00a0/g, " ");
}
