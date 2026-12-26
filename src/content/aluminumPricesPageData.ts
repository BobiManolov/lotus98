/**
 * Цени на алуминиеви врати и плъзгаща дограма: с ДДС и монтаж, при 100% аванс, както са на lotos98.eu.
 * От кога са валидни пише в PRICES_VALID_FROM (src/content/site.ts). tests/pagePrices.test.ts пази всяка цена.
 */
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";

export type PriceEntry = {
  label: string;
  price: string;
};

export type SplitPriceCard = {
  size: string;
  white: PriceEntry[];
  color: PriceEntry[];
};

export const ALUMINUM_PRICES_TITLE = "Алуминиева дограма - Цени";

export const ALUMINUM_PRICES_SUBTITLE =
  "Ориентировъчни цени за София за алуминиеви врати и плъзгаща се алуминиева дограма. Крайната цена зависи от размери, конфигурация, пълнеж, цвят и монтаж.";

export const ALUMINUM_HERO_IMAGE =
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1800&q=82";

export const ALUMINUM_DOORS_STANDARD_CONFIGURATION = [
  "Каса с ширина 38 мм",
  "Брава",
  "Секретен патрон с ключ",
  "Регулируем насрещник",
  "Метални дръжки и розетки",
  "Панти",
  "По желание вратата може да бъде с WC патрон",
] as const;

export const ALUMINUM_DOORS_MATERIAL_NOTE =
  "Вратата се изработва от студен алуминиев профил, което я прави здрава, устойчива и подходяща за мокри помещения.";

export const ALUMINUM_DOORS_FILLINGS = [
  "Термопанел",
  "Огледало от двете страни",
  "Огледало от едната страна и термопанел от другата",
  "Матирано стъкло",
  "Стъкло Делта 2",
  "Други видове пълнежи по избор",
] as const;

export const ALUMINUM_DOORS_THRESHOLD_OPTIONS = [
  "Без праг (отворена каса) – с долна табла с четка.",
  "С праг (затворена каса) – с височина 50 мм или 60 мм",
  "Цената е еднаква и за двата варианта.",
] as const;

export const ALUMINUM_DOORS_SIZE_NOTES = [
  "Светлият отвор е със 100 мм по-малък от ширината на касата (например при каса 680 мм, отворът е 580 мм).",
  "Касата не обхваща цялата стена, затова е необходима допълнителна обработка (подмазване / обръщане). Тя не се извършва от нас.",
  "При наличие на перваз (перо), подмазването е от едната страна; без перваз – от двете страни.",
  "Первазът се предлага като допълнителна опция с ширина 28 мм или 50 мм",
] as const;

export const ALUMINUM_DOORS_ADDITIONAL_CONDITIONS = [
  "Ако старата врата е с метална каса, е необходимо изрязване на панела, за да се осигури достатъчен отвор за новата алуминиева врата.",
  "Цените НЕ включват демонтаж на метална дограма, демонтаж на метална каса и изрязване на панел при демонтаж.",
] as const;

export const ALUMINUM_DOOR_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "700 x 2000",
    white: [
      { label: "с термопанел", price: "265 €" },
      { label: "с огледало / термопанел", price: "301 €" },
      { label: "с огледало / огледало", price: "319 €" },
      { label: "с матирано стъкло", price: "296 €" },
      { label: "с Делта 2 стъкло", price: "281 €" },
    ],
    color: [
      { label: "с термопанел", price: "359 €" },
      { label: "с огледало / термопанел", price: "395 €" },
      { label: "с огледало / огледало", price: "366 €" },
      { label: "с матирано стъкло", price: "343 €" },
      { label: "с Делта 2 стъкло", price: "329 €" },
    ],
  },
  {
    size: "800 x 2000",
    white: [
      { label: "с термопанел", price: "277 €" },
      { label: "с огледало / термопанел", price: "321 €" },
      { label: "с огледало / огледало", price: "342 €" },
      { label: "с матирано стъкло", price: "315 €" },
      { label: "с Делта 2 стъкло", price: "297 €" },
    ],
    color: [
      { label: "с термопанел", price: "383 €" },
      { label: "с огледало / термопанел", price: "427 €" },
      { label: "с огледало / огледало", price: "391 €" },
      { label: "с матирано стъкло", price: "364 €" },
      { label: "с Делта 2 стъкло", price: "346 €" },
    ],
  },
  {
    size: "900 x 2000",
    white: [
      { label: "с термопанел", price: "294 €" },
      { label: "с огледало / термопанел", price: "345 €" },
      { label: "с огледало / огледало", price: "370 €" },
      { label: "с матирано стъкло", price: "337 €" },
      { label: "с Делта 2 стъкло", price: "317 €" },
    ],
    color: [
      { label: "с термопанел", price: "411 €" },
      { label: "с огледало / термопанел", price: "462 €" },
      { label: "с огледало / огледало", price: "421 €" },
      { label: "с матирано стъкло", price: "388 €" },
      { label: "с Делта 2 стъкло", price: "368 €" },
    ],
  },
  {
    size: "1000 x 2000",
    white: [
      { label: "с термопанел", price: "310 €" },
      { label: "с огледало / термопанел", price: "369 €" },
      { label: "с огледало / огледало", price: "397 €" },
      { label: "с матирано стъкло", price: "360 €" },
      { label: "с Делта 2 стъкло", price: "337 €" },
    ],
    color: [
      { label: "с термопанел", price: "438 €" },
      { label: "с огледало / термопанел", price: "497 €" },
      { label: "с огледало / огледало", price: "450 €" },
      { label: "с матирано стъкло", price: "313 €" },
      { label: "с Делта 2 стъкло", price: "389 €" },
    ],
  },
];

const { doorTrim, hardware } = DOGRAMA_PRICES;
const euro = (price: number) => `${Math.round(price)} €`;
/** Числата са от калкулатора за дограма. */
export const ALUMINUM_DOORS_EXTRA_PRICING = {
  title: "Перваз и WC патрон",
  rows: [
    { label: "перваз (перо) 28 мм – бял цвят", value: euro(doorTrim["28"].white) },
    { label: "перваз (перо) 28 мм – цветен", value: euro(doorTrim["28"].colored) },
    { label: "перваз 50 мм – бял цвят", value: euro(doorTrim["50"].white) },
    { label: "перваз 50 мм – цветен", value: euro(doorTrim["50"].colored) },
    { label: "WC патрон", value: `+ ${euro(hardware.wcCylinder)}` },
  ],
};

export const SINGLE_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "700 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм", price: "290 €" },
      { label: "с огледало / огледало 18 мм", price: "351 €" },
      { label: "с Делта 2 стъкло", price: "305 €" },
      { label: "с матирано стъкло", price: "323 €" },
      { label: "с термопанел", price: "285 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "306 €" },
      { label: "с огледало / огледало 18 мм", price: "366 €" },
      { label: "с Делта 2 стъкло", price: "320 €" },
      { label: "с матирано стъкло", price: "338 €" },
      { label: "с термопанел", price: "358 €" },
    ],
  },
  {
    size: "800 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм", price: "312 €" },
      { label: "с огледало / огледало 18 мм", price: "383 €" },
      { label: "с Делта 2 стъкло", price: "329 €" },
      { label: "с матирано стъкло", price: "350 €" },
      { label: "с термопанел", price: "305 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "328 €" },
      { label: "с огледало / огледало 18 мм", price: "399 €" },
      { label: "с Делта 2 стъкло", price: "345 €" },
      { label: "с матирано стъкло", price: "366 €" },
      { label: "с термопанел", price: "389 €" },
    ],
  },
  {
    size: "1000 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм", price: "354 €" },
      { label: "с огледало / огледало 18 мм", price: "446 €" },
      { label: "с Делта 2 стъкло", price: "376 €" },
      { label: "с матирано стъкло", price: "404 €" },
      { label: "с термопанел", price: "345 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "372 €" },
      { label: "с огледало / огледало 18 мм", price: "464 €" },
      { label: "с Делта 2 стъкло", price: "394 €" },
      { label: "с матирано стъкло", price: "421 €" },
      { label: "с термопанел", price: "450 €" },
    ],
  },
];

export const DOUBLE_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "2000 x 1350",
    white: [
      { label: "с бяло стъкло 4 мм", price: "474 €" },
      { label: "с бяло / бяло 18 мм", price: "521 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "541 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "509 €" },
      { label: "с бяло / бяло 18 мм", price: "556 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "577 €" },
    ],
  },
  {
    size: "2000 x 1500",
    white: [
      { label: "с бяло стъкло 4 мм", price: "508 €" },
      { label: "с бяло / бяло 18 мм", price: "561 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "584 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "545 €" },
      { label: "с бяло / бяло 18 мм", price: "598 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "621 €" },
    ],
  },
  {
    size: "2000 x 2200",
    white: [
      { label: "с бяло стъкло 4 мм", price: "666 €" },
      { label: "с бяло / бяло 18 мм", price: "749 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "785 €" },
      { label: "с матирано стъкло 4 мм", price: "766 €" },
      { label: "с термопанел", price: "648 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "712 €" },
      { label: "с бяло / бяло 18 мм", price: "795 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "831 €" },
      { label: "с матирано стъкло 4 мм", price: "812 €" },
      { label: "с термопанел", price: "871 €" },
    ],
  },
];

export const FOUR_PANEL_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "3000 x 1500",
    white: [
      { label: "с бяло стъкло 4 мм", price: "816 €" },
      { label: "с бяло / бяло 18 мм", price: "892 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "927 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "875 €" },
      { label: "с бяло / бяло 18 мм", price: "952 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "986 €" },
    ],
  },
  {
    size: "3000 x 1800",
    white: [
      { label: "с бяло стъкло 4 мм", price: "924 €" },
      { label: "с бяло / бяло 18 мм", price: "1019 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "1061 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "991 €" },
      { label: "с бяло / бяло 18 мм", price: "1086 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "1128 €" },
    ],
  },
  {
    size: "3000 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм", price: "996 €" },
      { label: "с бяло / бяло 18 мм", price: "1104 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "1151 €" },
      { label: "с матирано стъкло 4 мм", price: "1126 €" },
      { label: "с термопанел", price: "973 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм", price: "1067 €" },
      { label: "с бяло / бяло 18 мм", price: "1175 €" },
      { label: "с 4 сезона / бяло 18 мм", price: "1222 €" },
      { label: "с матирано стъкло 4 мм", price: "1197 €" },
      { label: "с термопанел", price: "1174 €" },
    ],
  },
];
