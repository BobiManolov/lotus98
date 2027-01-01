/**
 * Недовършената оферта се пази само в браузъра на клиента (localStorage), до 30 дни след последната
 * промяна. Описано е в „Политика за бисквитки“ – виж COOKIE_ROWS в src/content/legal.ts.
 */
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { GLASS_NONE, GLASS_PANEL, GLASS_PANEL_MIRROR, type GlassId, type SillKey } from "@/lib/dogramaCalc";
import {
  emptyExtras,
  emptyNet,
  emptyWindow,
  emptyWing,
  type ExtrasForm,
  type WindowForm,
  type WingForm,
} from "@/lib/dogramaForm";
import { emptyOffer, type Offer, type OfferItem } from "@/lib/dogramaOffer";

export const OFFER_STORAGE_KEY = "lotos98:dograma-offer";
export const INQUIRY_STORAGE_KEY = "lotos98:inquiry";
/** Сменя се, когато старите записи вече не могат да се прочетат без промяна. */
const VERSION = 2;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

/** Отвореният раздел не се пази: калкулаторът винаги започва от „Дограма“. */
export type CalculatorState = {
  window: WindowForm;
  extras: ExtrasForm;
  offer: Offer;
  /** Коя позиция от офертата се редактира. Без това след презареждане „Добави“ би я дублирало. */
  editingId: string | null;
};

export const emptyState = (): CalculatorState => ({
  window: emptyWindow(),
  extras: emptyExtras(),
  offer: emptyOffer(),
  editingId: null,
});

/** Стъкло, което вече го няма в цените, иначе би се сметнало за 0 €. */
const knownGlass = (id: GlassId, fallback: GlassId): GlassId =>
  [GLASS_NONE, GLASS_PANEL, GLASS_PANEL_MIRROR].includes(id) || DOGRAMA_PRICES.glass.some((g) => g.id === id) ? id : fallback;

/** Перваз или козирка с ширина, която вече не се предлага, се маха от записа: няма цена за нея. */
function knownSills<T extends { id: string }>(sills: Record<SillKey, T>, fresh: Record<SillKey, T>): Record<SillKey, T> {
  const known = (key: SillKey) => (DOGRAMA_PRICES.sills[key].some((s) => s.id === sills[key].id) ? sills[key] : fresh[key]);
  return { internal: known("internal"), external: known("external"), canopy: known("canopy") };
}

/** Допълва липсващите полета: записът може да е от по-стара версия на страницата. */
export function restoreWindow(saved: Partial<WindowForm> | undefined): WindowForm {
  const fresh = emptyWindow();
  const form = { ...fresh, ...saved };
  const wings = (form.wings ?? []).map((w: Partial<WingForm>) => ({ ...emptyWing(), ...w, net: { ...emptyNet(), ...w.net } }));
  return {
    ...form,
    wings: wings.length || form.manual || form.withoutFrame ? wings : fresh.wings,
    dividers: form.dividers ?? [],
    glass: knownGlass(form.glass, fresh.glass),
    glass2: knownGlass(form.glass2, fresh.glass2),
    sills: knownSills({ ...fresh.sills, ...form.sills }, fresh.sills),
    adapters: { ...fresh.adapters, ...form.adapters },
  };
}
function restoreExtras(saved: Partial<ExtrasForm> | undefined): ExtrasForm {
  const fresh = emptyExtras();
  const form = { ...fresh, ...saved };
  return {
    ...form,
    sills: knownSills({ ...fresh.sills, ...form.sills }, fresh.sills),
    adapter: { ...fresh.adapter, ...form.adapter },
    net: { ...fresh.net, ...form.net },
    glass: { ...fresh.glass, ...form.glass, id: knownGlass(form.glass?.id ?? "", fresh.glass.id) },
  };
}

export const loadState = (): CalculatorState => readSaved()?.state ?? emptyState();

/** Записаното в браузъра и кога е записано. null = няма запис или не може да се прочете. */
export function readSaved(): { state: CalculatorState; savedAt: number } | null {
  const fresh = emptyState();
  try {
    const raw = window.localStorage.getItem(OFFER_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { version?: number; savedAt?: number; state?: CalculatorState };
    const { state } = data;
    if (![1, VERSION].includes(data.version ?? 0) || !state || !data.savedAt || Date.now() - data.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(OFFER_STORAGE_KEY);
      return null;
    }
    // Полета, добавени след записа, идват от празните форми.
    const items = (state.offer.items ?? []).map(
      (item): OfferItem =>
        item.kind === "window"
          ? { ...item, form: restoreWindow(item.form) }
          : { ...item, form: restoreExtras(item.form) },
    );
    const transport = { ...fresh.offer.transport, ...state.offer.transport };
    // Във версия 1 двата курса извън София се записваха сами, без клиентът да ги е избирал.
    if (data.version === 1 && transport.trips === "2") transport.trips = "";
    const edited = items.find((i) => i.id === state.editingId);
    // Недовършена редакция на добавка се отказва: иначе „Запази промяната“ в „Дограма“ би я заменила с прозорец.
    const editsExtras = edited?.kind === "extras";
    const restored: CalculatorState = {
      window: restoreWindow(state.window),
      extras: editsExtras ? fresh.extras : restoreExtras(state.extras),
      offer: {
        number: state.offer.number ?? "",
        items,
        client: { ...fresh.offer.client, ...state.offer.client },
        transport,
      },
      editingId: edited && !editsExtras ? edited.id : null,
    };
    return { state: restored, savedAt: data.savedAt };
  } catch {
    // Блокирана памет (частен режим) или повреден запис.
    return null;
  }
}

/** Връща false, ако браузърът не позволява запис. */
export function saveState(state: CalculatorState): boolean {
  try {
    window.localStorage.setItem(OFFER_STORAGE_KEY, JSON.stringify({ version: VERSION, savedAt: Date.now(), state }));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedState(): void {
  try {
    window.localStorage.removeItem(OFFER_STORAGE_KEY);
  } catch {
    // Няма какво да се изтрие.
  }
}

// ── Запитване към „Контакти“ ─────────────────────────────────────────────────

/** Предава се през sessionStorage, за да не влизат данни в адреса на страницата. */
export type Inquiry = { name: string; email: string; phone: string; message: string };

export function saveInquiry(inquiry: Inquiry): boolean {
  try {
    window.sessionStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(inquiry));
    return true;
  } catch {
    return false;
  }
}
export function readInquiry(): Inquiry | null {
  try {
    const raw = window.sessionStorage.getItem(INQUIRY_STORAGE_KEY);
    const data = raw ? (JSON.parse(raw) as Partial<Inquiry>) : null;
    if (!data?.message) return null;
    return { name: data.name ?? "", email: data.email ?? "", phone: data.phone ?? "", message: data.message };
  } catch {
    return null;
  }
}
export function clearInquiry(): void {
  try {
    window.sessionStorage.removeItem(INQUIRY_STORAGE_KEY);
  } catch {
    // Няма какво да се изтрие.
  }
}
