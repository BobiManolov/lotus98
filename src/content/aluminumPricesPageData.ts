export type DoorPriceEntry = {
  label: string;
  withInstall: string;
  withoutInstall: string;
};

export type SlidingPriceEntry = {
  label: string;
  price: string;
};

export type SplitPriceCard = {
  size: string;
  white: DoorPriceEntry[] | SlidingPriceEntry[];
  color: DoorPriceEntry[] | SlidingPriceEntry[];
};

export const ALUMINUM_PRICES_TITLE = "Алуминиева дограма - Цени";

export const ALUMINUM_PRICES_SUBTITLE =
  "Ориентировъчни цени за София за алуминиеви врати и плъзгаща се алуминиева дограма. Крайната цена зависи от размери, конфигурация, пълнеж, цвят и монтаж.";

export const ALUMINUM_HERO_IMAGE =
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1800&q=82";

export const ALUMINUM_SECTION_NAV = [
  { href: "#aluminum-doors", label: "Алуминиеви врати" },
  { href: "#sliding-aluminum", label: "Плъзгаща се алуминиева дограма" },
] as const;

export const ALUMINUM_DOORS_INTRO = [
  "Алуминиевите врати са практично решение за много пространства. Най-често се използват за бани и тоалетни, но са подходящи и за вътрешни помещения, търговски обекти и други пространства.",
  "Вратите са българско производство и се изработват само по поръчка. Посочените цени са за най-предлагания модел алуминиева врата.",
] as const;

export const ALUMINUM_DOORS_STANDARD_CONFIGURATION = [
  "Каса с ширина 38 мм.",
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
  "С праг (затворена каса) – с височина 50 мм. или 60 мм.",
  "Цената е еднаква и за двата варианта.",
] as const;

export const ALUMINUM_DOORS_SIZE_NOTES = [
  "Светлият отвор е със 100 мм по-малък от ширината на касата (например при каса 680 мм., отворът е 580 мм.).",
  "Касата не обхваща цялата стена, затова е необходима допълнителна обработка (подмазване / обръщане).",
  "При наличие на перваз (перо), подмазването е от едната страна; без перваз – от двете страни.",
  "Первазът се предлага като допълнителна опция с ширина 28 мм. или 50 мм.",
] as const;

export const ALUMINUM_DOORS_ADDITIONAL_CONDITIONS = [
  "Ако старата врата е с метална каса, е необходимо изрязване на панела, за да се осигури достатъчен отвор за новата алуминиева врата.",
  "Цените НЕ включват демонтаж на метална дограма, демонтаж на метална каса и изрязване на панел при демонтаж.",
] as const;

export const ALUMINUM_DOOR_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "700 x 2000",
    white: [
      { label: "с термопанел", withInstall: "220 €", withoutInstall: "160 €" },
      { label: "с огледало / термопанел", withInstall: "250 €", withoutInstall: "190 €" },
      { label: "с огледало / огледало", withInstall: "270 €", withoutInstall: "200 €" },
      { label: "с матирано стъкло", withInstall: "250 €", withoutInstall: "190 €" },
      { label: "с Делта 2 стъкло", withInstall: "240 €", withoutInstall: "170 €" },
    ],
    color: [
      { label: "с термопанел", withInstall: "280 €", withoutInstall: "230 €" },
      { label: "с огледало / термопанел", withInstall: "310 €", withoutInstall: "260 €" },
      { label: "с огледало / огледало", withInstall: "290 €", withoutInstall: "240 €" },
      { label: "с матирано стъкло", withInstall: "270 €", withoutInstall: "210 €" },
      { label: "с Делта 2 стъкло", withInstall: "250 €", withoutInstall: "240 €" },
    ],
  },
  {
    size: "800 x 2000",
    white: [
      { label: "с термопанел", withInstall: "230 €", withoutInstall: "170 €" },
      { label: "с огледало / термопанел", withInstall: "270 €", withoutInstall: "200 €" },
      { label: "с огледало / огледало", withInstall: "290 €", withoutInstall: "220 €" },
      { label: "с матирано стъкло", withInstall: "270 €", withoutInstall: "200 €" },
      { label: "с Делта 2 стъкло", withInstall: "250 €", withoutInstall: "180 €" },
    ],
    color: [
      { label: "с термопанел", withInstall: "300 €", withoutInstall: "250 €" },
      { label: "с огледало / термопанел", withInstall: "340 €", withoutInstall: "280 €" },
      { label: "с огледало / огледало", withInstall: "310 €", withoutInstall: "260 €" },
      { label: "с матирано стъкло", withInstall: "280 €", withoutInstall: "230 €" },
      { label: "с Делта 2 стъкло", withInstall: "270 €", withoutInstall: "220 €" },
    ],
  },
  {
    size: "900 x 2000",
    white: [
      { label: "с термопанел", withInstall: "250 €", withoutInstall: "180 €" },
      { label: "с огледало / термопанел", withInstall: "280 €", withoutInstall: "210 €" },
      { label: "с огледало / огледало", withInstall: "310 €", withoutInstall: "240 €" },
      { label: "с матирано стъкло", withInstall: "280 €", withoutInstall: "210 €" },
      { label: "с Делта 2 стъкло", withInstall: "270 €", withoutInstall: "190 €" },
    ],
    color: [
      { label: "с термопанел", withInstall: "320 €", withoutInstall: "270 €" },
      { label: "с огледало / термопанел", withInstall: "370 €", withoutInstall: "310 €" },
      { label: "с огледало / огледало", withInstall: "330 €", withoutInstall: "280 €" },
      { label: "с матирано стъкло", withInstall: "300 €", withoutInstall: "250 €" },
      { label: "с Делта 2 стъкло", withInstall: "290 €", withoutInstall: "230 €" },
    ],
  },
  {
    size: "1000 x 2000",
    white: [
      { label: "с термопанел", withInstall: "260 €", withoutInstall: "180 €" },
      { label: "с огледало / термопанел", withInstall: "300 €", withoutInstall: "220 €" },
      { label: "с огледало / огледало", withInstall: "340 €", withoutInstall: "250 €" },
      { label: "с матирано стъкло", withInstall: "300 €", withoutInstall: "220 €" },
      { label: "с Делта 2 стъкло", withInstall: "280 €", withoutInstall: "200 €" },
    ],
    color: [
      { label: "с термопанел", withInstall: "350 €", withoutInstall: "280 €" },
      { label: "с огледало / термопанел", withInstall: "390 €", withoutInstall: "330 €" },
      { label: "с огледало / огледало", withInstall: "360 €", withoutInstall: "290 €" },
      { label: "с матирано стъкло", withInstall: "320 €", withoutInstall: "260 €" },
      { label: "с Делта 2 стъкло", withInstall: "300 €", withoutInstall: "240 €" },
    ],
  },
];

export const ALUMINUM_DOORS_EXTRA_PRICING = {
  title: "Перваз и WC патрон",
  rows: [
    "Цена на перваз (перо) с ширина 28 мм. за една врата: бял цвят – 30 €; цветен – 40 €.",
    "Цена на перваз с ширина 50 мм.: бял цвят – 50 €; цветен – 60 €.",
    "Увеличението на цената за WC патрон е 10 €.",
  ],
} as const;

export const ALUMINUM_COLOR_OPTIONS = ["бял", "златен дъб", "орех", "тъмен дъб", "махагон", "антрацитно сиво"] as const;

export const ALUMINUM_DOORS_INSTALLATION_NOTE =
  "Цената с монтаж включва: ДДС, снемане на размери, монтаж, демонтаж на старата дървена дограма, алуминиеви профили, уплътнения, различни видове пълнежи, обков, отстъпки – 7% + 5% за авансово плащане на цялата сума.";

export const ALUMINUM_DOORS_TRANSPORT_NOTES = [
  "Транспортът е безплатен в границите на гр. София при поръчка на врати с монтаж.",
  "Извън рамките на гр. София таксата за транспорт е 0,60 €/км.",
  "Разстоянието се измерва от метростанция СЕРДИКА.",
] as const;

export const SLIDING_INTRO = [
  "Цени за цели конфигурации на плъзгащи се врати и прозорци от студен алуминиев профил с долно водене.",
  "Не са подходящи за помещения, които се отопляват през цялата зима.",
  "Всички плъзгащи системи се изработват по снети или подадени размери.",
] as const;

export const SINGLE_SLIDING_EXPLANATION = [
  "При единично плъзгане с едно крило крилото се прави с размер на отвора и се плъзга странично по стената върху каса, която е двойно по-широка (една релса).",
  "Подходящо решение, когато няма място за врата с отваряне на панти.",
  "Стената трябва да бъде в една равнина.",
  "По трасето на плъзгане не трябва да има подови первази, цокли от плочки, контакти, ключове, розетки на комини и други препятствия.",
] as const;

export const SINGLE_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "700 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "210 €" },
      { label: "с огледало / огледало 18 мм.", price: "270 €" },
      { label: "с делта 2 стъкло", price: "230 €" },
      { label: "с матирано стъкло", price: "240 €" },
      { label: "с термопанел", price: "210 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "220 €" },
      { label: "с огледало / огледало 18 мм.", price: "280 €" },
      { label: "с делта 2 стъкло", price: "230 €" },
      { label: "с матирано стъкло", price: "250 €" },
      { label: "с термопанел", price: "270 €" },
    ],
  },
  {
    size: "1000 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "260 €" },
      { label: "с огледало / огледало 18 мм.", price: "340 €" },
      { label: "с делта 2 стъкло", price: "280 €" },
      { label: "с матирано стъкло", price: "300 €" },
      { label: "с термопанел", price: "250 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "270 €" },
      { label: "с огледало / огледало 18 мм.", price: "350 €" },
      { label: "с делта 2 стъкло", price: "290 €" },
      { label: "с матирано стъкло", price: "310 €" },
      { label: "с термопанел", price: "340 €" },
    ],
  },
  {
    size: "1000 x 2200",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "280 €" },
      { label: "с огледало / огледало 18 мм.", price: "370 €" },
      { label: "с делта 2 стъкло", price: "300 €" },
      { label: "с матирано стъкло", price: "330 €" },
      { label: "с термопанел", price: "270 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "290 €" },
      { label: "с огледало / огледало 18 мм.", price: "380 €" },
      { label: "с делта 2 стъкло", price: "310 €" },
      { label: "с матирано стъкло", price: "340 €" },
      { label: "с термопанел", price: "370 €" },
    ],
  },
];

export const SLIDING_INSTALLATION_NOTE =
  "Цената с монтаж включва: ДДС, снемане на размери, монтаж, демонтаж на старата дървена дограма, студен алуминиев профил, различни видове пълнежи, обков, отстъпки – 7% + 5% за авансово плащане на цялата сума.";

export const SLIDING_TRANSPORT_NOTES = [
  "Транспортът е безплатен в границите на гр. София при поръчка на дограма.",
  "Извън рамките на гр. София таксата за транспорт е 0,60 €/км.",
  "Разстоянието се измерва от метростанция СЕРДИКА.",
] as const;

export const DOUBLE_SLIDING_EXPLANATION = [
  "При двойно плъзгане с две крила касата се прави на големина колкото отвора и дограмата запълва целия отвор.",
] as const;

export const DOUBLE_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "2000 x 1350",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "370 €" },
      { label: "с бяло / бяло 18 мм.", price: "410 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "420 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "400 €" },
      { label: "с бяло / бяло 18 мм.", price: "450 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "470 €" },
    ],
  },
  {
    size: "2000 x 1500",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "390 €" },
      { label: "с бяло / бяло 18 мм.", price: "440 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "460 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "430 €" },
      { label: "с бяло / бяло 18 мм.", price: "480 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "510 €" },
    ],
  },
  {
    size: "2000 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "480 €" },
      { label: "с бяло / бяло 18 мм.", price: "540 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "570 €" },
      { label: "с матирано стъкло 4 мм.", price: "560 €" },
      { label: "с термопанел", price: "470 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "530 €" },
      { label: "с бяло / бяло 18 мм.", price: "590 €" },
      { label: "с 4 сезона / бяло 18 мм.", price: "630 €" },
      { label: "с матирано стъкло 4 мм.", price: "610 €" },
      { label: "с термопанел", price: "670 €" },
    ],
  },
];

export const FOUR_PANEL_SLIDING_PRICE_CARDS: SplitPriceCard[] = [
  {
    size: "3000 x 1500",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "660 €" },
      { label: "с бяло/бяло 18 мм.", price: "740 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "770 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "690 €" },
      { label: "с бяло/бяло 18 мм.", price: "770 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "810 €" },
    ],
  },
  {
    size: "3000 x 1800",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "750 €" },
      { label: "с бяло/бяло 18 мм.", price: "840 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "880 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "790 €" },
      { label: "с бяло/бяло 18 мм.", price: "880 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "920 €" },
    ],
  },
  {
    size: "3000 x 2000",
    white: [
      { label: "с бяло стъкло 4 мм.", price: "800 €" },
      { label: "с бяло/бяло 18 мм.", price: "910 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "950 €" },
      { label: "с матирано стъкло 4 мм.", price: "930 €" },
      { label: "с термопанел", price: "780 €" },
    ],
    color: [
      { label: "с бяло стъкло 4 мм.", price: "850 €" },
      { label: "с бяло/бяло 18 мм.", price: "950 €" },
      { label: "с 4 сезона/бяло 18 мм.", price: "1000 €" },
      { label: "с матирано стъкло 4 мм.", price: "970 €" },
      { label: "с термопанел", price: "1060 €" },
    ],
  },
];

export const FOUR_PANEL_SLIDING_INSTALLATION_NOTE =
  "Цената с монтаж включва: ДДС, снемане на размери, монтаж, демонтаж на старата дървена дограма, студен алуминиев профил, различни видове пълнежи, обков, отстъпки – 7% + 5% за авансово плащане на цялата сума.";
