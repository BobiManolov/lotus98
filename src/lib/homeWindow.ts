/** Малкият калкулатор на началната страница. Смята със същите функции и цени като /pvc-kalkulator. */
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { panesForWidth } from "@/content/homeCalculator";
import { emptyWindow, hasErrors, num, windowIssues, type WindowForm } from "@/lib/dogramaForm";
import { priceWindow } from "@/lib/dogramaOffer";
import { emptyState, readSaved, saveState } from "@/lib/dogramaStorage";

export type HomeSize = { width: string; height: string };

export const homeWindow = ({ width, height }: HomeSize): WindowForm => ({
  ...emptyWindow(),
  width,
  height,
  panes: panesForWidth(num(width)),
});

/** Цена при 100% аванс, или съобщение какво да се поправи. */
export function homeQuote(form: WindowForm): { price: number | null; message: string } {
  if (!form.width.trim() || !form.height.trim()) return { price: null, message: "Въведете ширина и височина." };
  const issues = windowIssues(DOGRAMA_PRICES, form);
  const message = (issues.width ?? issues.height ?? issues.layout)?.text ?? "";
  if (hasErrors(issues) || issues.width || issues.height) return { price: null, message };
  return { price: priceWindow(form)?.price100 ?? null, message };
}

/**
 * Прехвърля прозореца в калкулатора. Събраната оферта остава, сменя се само започнатото изделие.
 * Ако клиентът не е пипал размерите тук, започнатото от него в калкулатора не се заменя.
 */
export function openInCalculator(form: WindowForm, touched: boolean): void {
  const state = readSaved()?.state ?? emptyState();
  if (!touched && (state.window.width || state.window.height || state.window.withoutFrame)) return;
  saveState({ ...state, tab: "window", window: form, editingId: null });
}
