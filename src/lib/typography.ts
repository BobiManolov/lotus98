/**
 * Неделими интервали: число и мярка („1000 мм“, „1998 г.“), размер („700 × 2000“), номер в адрес („ап. 29“)
 * и телефон остават на един ред. Прилага се сама за целия текст в сайта – виж src/lib/jsx/jsx-runtime.ts.
 */
const NBSP = "\u00a0";

/** Мерките, пред които интервалът не се къса. По-дългите са преди по-късите. */
const UNIT = "(?:мм|см|км|м²|м2|м|л\\.\\s?м\\.|л\\.м\\.|г\\.|ч\\.|кг|бр\\.|€|лв\\.|%|dB|W)";
const END = "(?![\\p{L}\\p{N}])";

const NUMBER_UNIT = new RegExp(`(\\d\\+?) (?=${UNIT}${END})`, "gu");
const SIZE = /(\d) ([×x]) (?=\d)/gu;
/** „0894 724 164“ и „10 000“. */
const DIGIT_GROUPS = /(?<![\d,.])\d{1,4}(?: \d{3})+(?!\d)/gu;
const ABBREVIATION = /(?<![\p{L}\p{N}])(ап|бл|ет|вх|чл|ал|стр|бр)\. (?=\d|\p{Lu}(?!\p{L}))/gu;
const STARTS_WITH_UNIT = new RegExp(`^ (?=${UNIT}${END})`, "u");

export function keepTogether(text: string): string {
  return text
    .replace(NUMBER_UNIT, `$1${NBSP}`)
    .replace(SIZE, `$1${NBSP}$2${NBSP}`)
    .replace(DIGIT_GROUPS, (digits) => digits.replaceAll(" ", NBSP))
    .replace(ABBREVIATION, `$1.${NBSP}`);
}

const endsWithDigit = (value: unknown) => typeof value === "number" || (typeof value === "string" && /\d$/.test(value));

/** Същото за съдържанието на един елемент. В `{цена} €` числото и мярката са отделни парчета. */
export function keepTogetherChildren(children: unknown): unknown {
  if (typeof children === "string") return keepTogether(children);
  if (!Array.isArray(children)) return children;
  return children.map((child, i) => {
    if (typeof child !== "string") return child;
    const text = keepTogether(child);
    return i > 0 && endsWithDigit(children[i - 1]) ? text.replace(STARTS_WITH_UNIT, NBSP) : text;
  });
}
