/**
 * Поръчката от калкулатора за комарници: позиции, услуги, суми, текст за запитването и запазване в браузъра.
 * Пази се само изборът на клиента, а цените се смятат наново – стар запис никога не показва стара цена.
 */
import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { DOGRAMA_DISCLAIMER } from "@/content/dogramaTexts";
import { PRICES_VALID_FROM, SOFIA_DELIVERY_EUR, VISIT_FEE_EUR } from "@/content/site";
import { countIssue } from "@/lib/dogramaForm";
import { euro } from "@/lib/dogramaOffer";
import { at50, NET_EXTRAS, quoteNet, type NetChoice, type NetQuote } from "@/lib/netPricing";

export const NET_TYPE_LABELS: Record<NetType, string> = {
  static: "Статичен комарник (25/17 мм)",
  window: "Комарник на панти за прозорец (25/17 мм)",
  door: "Комарник на панти за балконска врата (42/17 мм)",
  roller: "Ролетен комарник",
  plisse: "Комарник едностранно плисе",
  plisse2: "Комарник двустранно плисе",
};

export type NetOrderItem = NetChoice & { id: string; count: number };
export type NetServices = { montage: boolean; delivery: boolean; measurement: boolean };
export type NetOrder = { items: NetOrderItem[]; services: NetServices };

export const emptyNetOrder = (): NetOrder => ({ items: [], services: { montage: false, delivery: false, measurement: false } });

export type PricedNetItem = NetOrderItem & { label: string; price: number } & Extract<NetQuote, { err?: undefined }>;

export function priceNetItem(item: NetOrderItem): PricedNetItem | null {
  const quote = quoteNet(item);
  return quote.err === undefined ? { ...item, ...quote, label: NET_TYPE_LABELS[item.type], price: quote.unit * item.count } : null;
}
export const priceNetItems = (items: NetOrderItem[]) => items.flatMap((item) => priceNetItem(item) ?? []);

/** При монтаж доставката е задължителна; като се махне монтажът, важи пак изборът на клиента. */
export const hasDelivery = (services: NetServices) => services.delivery || services.montage;

export function netOrderTotals({ items, services }: NetOrder) {
  const priced = priceNetItems(items);
  const sumItems = priced.reduce((sum, i) => sum + i.price, 0);
  const pieces = priced.reduce((sum, i) => sum + i.count, 0);
  const montage = services.montage ? pieces * NET_EXTRAS.install : 0;
  const fees = (hasDelivery(services) ? SOFIA_DELIVERY_EUR : 0) + (services.measurement ? VISIT_FEE_EUR : 0);
  return {
    sumItems,
    pieces,
    montage,
    grand: sumItems + montage + fees,
    // Доставката и огледът са с една цена, независимо от аванса.
    grand50: at50(sumItems + montage) + fees,
  };
}

/** Обикновен текст за съобщението в „Контакти“. */
export function netOrderToText(order: NetOrder): string {
  const totals = netOrderTotals(order);
  const { services } = order;
  const lines = ["Ориентировъчна оферта за комарници", ""];
  priceNetItems(order.items).forEach((item, i) => {
    const extras = [item.frame && "с каса 25/17 мм", item.springHinges && "с напрегнати панти"].filter(Boolean);
    lines.push(
      `${i + 1}. ${item.label}`,
      `   ${item.width} × ${item.height} мм, ${item.count} бр. · Цвят: ${item.colored ? "цветен" : "бял"}${extras.length ? ` · ${extras.join(", ")}` : ""}`,
      `   ${euro(item.price)}`,
      "",
    );
  });
  lines.push(services.montage ? `Монтаж: ${euro(totals.montage)}` : "Без монтаж");
  lines.push(hasDelivery(services) ? `Доставка в София: ${euro(SOFIA_DELIVERY_EUR)}` : "Без доставка");
  if (services.measurement) lines.push(`Вземане на размери: ${euro(VISIT_FEE_EUR)}`);
  lines.push(`Общо при 100% аванс: ${euro(totals.grand)}`, `Общо при 50% аванс: ${euro(totals.grand50)}`);
  lines.push("", `${DOGRAMA_DISCLAIMER} Валидни от ${PRICES_VALID_FROM}`);
  return lines.join("\n").replace(/\u00a0/g, " ");
}

// ── Запазване в браузъра ─────────────────────────────────────────────────────

/** Описано е в „Политика за бисквитки“ – виж COOKIE_ROWS в src/content/legal.ts. */
export const NET_ORDER_STORAGE_KEY = "lotos98:net-order";
const VERSION = 1;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function restoreItem(saved: Partial<NetOrderItem>, index: number): NetOrderItem | null {
  const { type, width, height, count } = saved;
  if (!type || !(type in DOGRAMA_PRICES.nets.tables) || countIssue(String(count ?? "")) || !count) return null;
  const item: NetOrderItem = {
    id: saved.id || String(index),
    type,
    width: Number(width),
    height: Number(height),
    count,
    colored: Boolean(saved.colored),
    frame: Boolean(saved.frame),
    springHinges: Boolean(saved.springHinges),
  };
  return priceNetItem(item) ? item : null;
}

/** Празна поръчка, ако няма запис, той е стар или не може да се прочете. */
export function loadNetOrder(): NetOrder {
  const fresh = emptyNetOrder();
  try {
    const raw = window.localStorage.getItem(NET_ORDER_STORAGE_KEY);
    if (!raw) return fresh;
    const data = JSON.parse(raw) as { version?: number; savedAt?: number; order?: Partial<NetOrder> } | null;
    if (data?.version !== VERSION || !data.savedAt || Date.now() - data.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(NET_ORDER_STORAGE_KEY);
      return fresh;
    }
    return {
      items: (data.order?.items ?? []).flatMap((item, i) => restoreItem(item, i) ?? []),
      services: { ...fresh.services, ...data.order?.services },
    };
  } catch {
    // Блокирана памет (частен режим) или повреден запис.
    return fresh;
  }
}

/** Празната поръчка не се пази. */
export function saveNetOrder(order: NetOrder): void {
  try {
    const { montage, delivery, measurement } = order.services;
    if (!order.items.length && !montage && !delivery && !measurement) window.localStorage.removeItem(NET_ORDER_STORAGE_KEY);
    else window.localStorage.setItem(NET_ORDER_STORAGE_KEY, JSON.stringify({ version: VERSION, savedAt: Date.now(), order }));
  } catch {
    // Без памет калкулаторът работи, само че поръчката не остава след презареждане.
  }
}
