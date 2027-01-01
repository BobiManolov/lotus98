/** Имена и обяснения в калкулатора за дограма (/pvc-kalkulator) и в офертата от него. */
import type { DogramaColor, GlassGroup, NetType } from "@/content/dogramaPrices";
import type { Demolition, ExtraAdapterType, ProductId } from "@/lib/dogramaCalc";

export const DOGRAMA_TITLE = "Калкулатор за PVC и алуминиева дограма";

export const DOGRAMA_DISCLAIMER =
  "Цените са в евро с ДДС и са ориентировъчни. Важи писмената оферта, която изпращаме след проверка на размерите.";

/** Какво значат двете цени. */
export const ADVANCE_HINT = "100% аванс значи, че плащате всичко предварително, затова цената е по-ниска. При 50% плащате предварително половината.";

export const PRODUCT_LABELS: Record<ProductId, string> = {
  vivaplast: "PVC прозорец Вива пласт",
  aluplast: "PVC прозорец Алупласт",
  vivaplastDoor: "PVC врата с брава Вива пласт",
  aluplastDoor: "PVC врата с брава Алупласт",
  alWindow: "Алуминиев прозорец",
  alDoor: "Алуминиева врата с брава",
  alSlidingSingle: "Плъзгаща алуминиева дограма с единична релса",
  alSlidingDouble: "Плъзгаща алуминиева дограма с двойна релса",
  alSlidingTriple: "Плъзгаща алуминиева дограма с тройна релса",
};

export const COLOR_LABELS: Record<DogramaColor, string> = {
  white: "Бял",
  colored: "Дървесен или антрацитно сив",
};

export const GLASS_GROUP_LABELS: Record<GlassGroup, string> = {
  double: "Двойни стъклопакети",
  triple: "Тройни стъклопакети",
  decor: "Матирани, цветни и огледални",
  single: "Единични стъкла",
};
/** Четирите стъклопакета, които се показват като големи бутони. */
export const FEATURED_GLASS = [
  { id: "bw-bw-24", title: "Двоен, стандартен", text: "Бяло/бяло, 24 мм" },
  { id: "bw-ka-24", title: "Двоен, пази топлината", text: "Бяло/Ка, 24 мм. Стъклото Ка намалява загубата на топлина." },
  { id: "4s-bw-24", title: "Двоен „4 сезона“", text: "4 сезона/бяло, 24 мм. Отразява топлината в двете посоки." },
  { id: "4s-bw-ka-32", title: "Троен „4 сезона“ и Ка", text: "4 сезона/бяло/Ка, 32 мм. Три стъкла, от които две пазят топлината." },
] as const;
export const PANEL_LABEL = "PVC термопанел (плътен, без стъкло)";
export const PANEL_MIRROR_LABEL = "PVC термопанел с огледало";
export const NO_GLASS_LABEL = "Без стъкло и пълнеж";

export const NET_LABELS: Record<NetType, string> = {
  static: "Статичен (25/17 мм)",
  window: "На панти за прозорец (25/17 мм)",
  door: "На панти за врата (42/17 мм)",
  roller: "Ролетен",
  plisse: "Плисе, едностранно",
  plisse2: "Плисе, двустранно",
};

/** За клиент, който вижда видовете за първи път. Подробните описания са в „Комарници – Цени“. */
export const NET_HINTS: Record<NetType, string> = {
  static: "Стои неподвижно, закрепен отвън.",
  window: "Закрепен е отвън на панти и се отваря като врата.",
  door: "Закрепен е отвън на панти, за балконска врата.",
  roller: "Мрежата се навива в кутия.",
  plisse: "Мрежата се сгъва и се събира в единия край.",
  plisse2: "Мрежата се сгъва и се събира в двата края, а се затваря към средата.",
};

export const DEMOLITION_LABELS: Record<Demolition, string> = {
  none: "Няма какво да се сваля",
  wood: "Дървена – свалянето е безплатно",
  pvc: "PVC или алуминиева",
  metal: "Винкелна (метална)",
};
/** Как се пише в офертата. */
export const DEMOLITION_OFFER: Record<Demolition, string> = {
  none: "без демонтаж",
  wood: "безплатен демонтаж на дървена дограма",
  pvc: "демонтаж на PVC или алуминиева дограма",
  metal: "демонтаж на винкелна дограма",
};

export const ADAPTER_LABELS: Record<ExtraAdapterType, string> = {
  pvcStraight: "PVC, за прав ъгъл",
  pvcFree: "PVC, за произволен ъгъл",
  aluminiumStraight: "Алуминиев, за прав ъгъл",
  aluminiumFree: "Алуминиев, за произволен ъгъл",
};

export const SILL_LABELS = { internal: "Вътрешен перваз", external: "Външен перваз", canopy: "Козирка" } as const;
/** Размерът е пръв, за да се вижда и в тясно поле: „200 мм, алуминиев“. */
export const sillOptionLabel = (key: keyof typeof SILL_LABELS, id: string) =>
  ({ internal: `${id === "200" ? "до " : ""}${id} мм, PVC`, external: `${id} мм, алуминиев`, canopy: `${id} мм, алуминиева` })[key];
export const DOOR_TRIM_LABELS = { none: "Без перваз", "28": "Перваз 28 мм", "50": "Перваз 50 мм" } as const;
export const THRESHOLD_LABELS = { open: "Без праг", closed: "С праг" } as const;
export const CYLINDER_LABELS = { key: "Патрон с ключ", wc: "WC патрон" } as const;
export const FRAME_PROFILE_LABELS = { high: "Висока каса", low: "Ниска каса" } as const;

/** „2-ри етаж“, „7-ми етаж“, „21-ви етаж“. */
export function floorLabel(n: number): string {
  const teen = n % 100 > 10 && n % 100 < 20;
  const suffix = teen ? "ти" : ({ 1: "ви", 2: "ри", 7: "ми", 8: "ми" }[n % 10] ?? "ти");
  return `${n}-${suffix} етаж`;
}
