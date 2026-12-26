/** Подредба на крилата в схемата на прозореца (src/components/dograma/WindowDrawing.tsx). */
import { isDoor, isSliding } from "@/lib/dogramaCalc";
import { effectiveWings, isManual, layoutSizes, num, type Pane, type WindowForm } from "@/lib/dogramaForm";

/** Най-много толкова еднакви крила се рисуват. */
export const MAX_DRAWN = 8;

/** Една част от прозореца в милиметри, спрямо горния ляв ъгъл на рамката. */
export type Part = { x: number; y: number; w: number; h: number; kind: Pane; tilt: boolean; net: boolean };

/** Крилата при плъзгане и при двукрила врата се допират; другаде между тях има делител. */
const gapBetween = (form: WindowForm) => (isSliding(form.product) || isDoor(form.product) ? 0 : 40);

export function drawingParts(form: WindowForm, W: number, H: number): Part[] {
  const wings = effectiveWings(form).filter((w) => w.width && w.height && w.count);
  if (!isManual(form)) {
    const s = layoutSizes(form);
    if (!s) return [];
    let x = form.product === "alSlidingSingle" ? 0 : 38;
    let opened = 0;
    const tilt = wings[0]?.tilt ?? 0;
    const nets = wings[0]?.net.type ? (wings[0].net.count.trim() ? num(wings[0].net.count) : wings[0].count) : 0;
    return form.panes.map((kind, i) => {
      const w = Math.max(20, s.paneWidths[i]);
      const part: Part = {
        x,
        y: form.product === "alSlidingSingle" ? 0 : 38,
        w,
        h: Math.max(20, s.paneHeight),
        kind,
        tilt: kind === "open" && opened < tilt,
        net: kind === "open" && opened < nets,
      };
      if (kind === "open") opened++;
      const joined = isSliding(form.product) || (isDoor(form.product) && kind === "open" && form.panes[i + 1] === "open");
      x += w + (joined ? 0 : 40);
      return part;
    });
  }
  // Въведени на ръка – само за ориентир. Първо с рамка и делители между крилата; ако не се поберат, плътно едно до друго.
  const tries = form.withoutFrame ? [[0, 40]] : [[38, gapBetween(form)], [38, 0], [0, 0]];
  const placed = tries.map(([edge, gap]) => placeInRows(wings, W, H, edge, gap));
  return placed.reduce((best, next) => (next.length > best.length ? next : best));
}

/** Реди крилата отляво надясно, после на нов ред. Крило, за което няма място, не се рисува. */
function placeInRows(wings: ReturnType<typeof effectiveWings>, W: number, H: number, edge: number, gap: number): Part[] {
  const result: Part[] = [];
  let x = edge;
  let y = edge;
  let rowHeight = 0;
  for (const wing of wings) {
    const nets = wing.net.type ? (wing.net.count.trim() ? num(wing.net.count) : wing.count) : 0;
    for (let n = 0; n < Math.min(wing.count, MAX_DRAWN); n++) {
      if (x + wing.width > W + 2 && x > edge) {
        x = edge;
        y += rowHeight + gap;
        rowHeight = 0;
      }
      if (y + wing.height > H + 40) break;
      result.push({
        x,
        y,
        w: Math.min(wing.width, W - x),
        h: Math.min(wing.height, H - y),
        kind: "open",
        tilt: n < wing.tilt,
        net: n < nets,
      });
      x += wing.width + gap;
      rowHeight = Math.max(rowHeight, wing.height);
    }
  }
  return result;
}
