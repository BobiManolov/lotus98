import type { Pane } from "@/lib/dogramaForm";

/** Малкият калкулатор на началната страница: с какъв прозорец започва. */
export const HOME_START = { width: "1400", height: "1400" };

/** На колко части е прозорецът според ширината (мм). Друго разделяне се избира в големия калкулатор. */
export function panesForWidth(width: number): Pane[] {
  if (width <= 900) return ["open"];
  return width <= 1900 ? ["open", "fixed"] : ["open", "fixed", "open"];
}
