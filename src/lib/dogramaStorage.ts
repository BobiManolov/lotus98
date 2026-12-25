/**
 * Недовършената оферта се пази само в браузъра на клиента (localStorage), до 30 дни след последната
 * промяна. Описано е в „Политика за бисквитки“ – виж COOKIE_ROWS в src/content/legal.ts.
 */
import { emptyExtras, emptyWindow, type ExtrasForm, type WindowForm } from "@/lib/dogramaForm";
import { emptyOffer, type Offer, type OfferItem } from "@/lib/dogramaOffer";

export const OFFER_STORAGE_KEY = "lotos98:dograma-offer";
export const INQUIRY_STORAGE_KEY = "lotos98:inquiry";
/** Сменя се, когато старите записи вече не могат да се прочетат. */
const VERSION = 1;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export type CalculatorState = {
  tab: "window" | "extras";
  window: WindowForm;
  extras: ExtrasForm;
  offer: Offer;
};

export const emptyState = (): CalculatorState => ({
  tab: "window",
  window: emptyWindow(),
  extras: emptyExtras(),
  offer: emptyOffer(),
});

export function loadState(): CalculatorState {
  const fresh = emptyState();
  try {
    const raw = window.localStorage.getItem(OFFER_STORAGE_KEY);
    if (!raw) return fresh;
    const data = JSON.parse(raw) as { version?: number; savedAt?: number; state?: CalculatorState };
    const { state } = data;
    if (data.version !== VERSION || !state || !data.savedAt || Date.now() - data.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(OFFER_STORAGE_KEY);
      return fresh;
    }
    // Полета, добавени след записа, идват от празните форми.
    const items = (state.offer.items ?? []).map(
      (item): OfferItem =>
        item.kind === "window"
          ? { ...item, form: { ...emptyWindow(), ...item.form } }
          : { ...item, form: { ...emptyExtras(), ...item.form } },
    );
    return {
      tab: state.tab === "extras" ? "extras" : "window",
      window: { ...fresh.window, ...state.window },
      extras: { ...fresh.extras, ...state.extras },
      offer: {
        number: state.offer.number ?? "",
        items,
        client: { ...fresh.offer.client, ...state.offer.client },
        transport: { ...fresh.offer.transport, ...state.offer.transport },
      },
    };
  } catch {
    // Блокирана памет (частен режим) или повреден запис.
    return fresh;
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
