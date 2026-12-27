export type ProductDetailPage = {
  slug: string;
  title: string;
  /** Кратко заглавие за Google. */
  seoTitle: string;
  /** Описание за Google и при споделяне, до около 155 знака. */
  description: string;
  placeholder: string;
};

export const PRODUCT_DETAIL_PAGES: readonly ProductDetailPage[] = [
  {
    slug: "pvc-dograma",
    title: "PVC дограма",
    seoTitle: "PVC дограма – прозорци и врати от производител",
    description:
      "Предимствата на PVC дограмата, как да изберете отваряемост, от какво зависи цената и как се вземат размерите. Производство и монтаж в София.",
    placeholder: "Информация за този продукт ще бъде добавена скоро.",
  },
  {
    slug: "aluminieva-dograma",
    title: "Алуминиева дограма",
    seoTitle: "Алуминиева дограма – врати и плъзгащи системи",
    description:
      "Студен алуминиев профил за врати за баня, вътрешни прегради и неотопляеми тераси. Предимства, къде е подходящ и кога е по-добре да изберете PVC.",
    placeholder: "Подробно описание на продукта предстои.",
  },
  {
    slug: "staklopaketi",
    title: "Стъклопакети",
    seoTitle: "Стъклопакети – видове стъкла и дебелини",
    description:
      "Видове стъкла, стъклопакети и дебелини, обяснени така, че да изберете подходящия за дома си.",
    placeholder: "Информация за този продукт ще бъде добавена скоро.",
  },
  {
    slug: "komarnitsi",
    title: "Комарници",
    seoTitle: "Комарници за прозорци и врати – видове",
    description:
      "Статични, на панти, ролетни и плисе комарници: предимства на всеки вид, къде е подходящ и какво е важно при поръчка.",
    placeholder: "Подробно описание на продукта предстои.",
  },
  {
    slug: "pervazi-i-kozirki",
    title: "Первази и козирки",
    seoTitle: "Первази и козирки за прозорци",
    description:
      "Вътрешни PVC и външни алуминиеви первази и козирки: за какво служат, как да ги планирате и кога да се монтират.",
    placeholder: "Информация за този продукт ще бъде добавена скоро.",
  },
  {
    slug: "vatreshni-shtori",
    title: "Вътрешни щори",
    seoTitle: "Вътрешни щори за PVC и алуминиева дограма",
    description:
      "Хоризонтални щори за PVC и алуминиева дограма: контрол на светлината, поддръжка и подходящи решения за дома и офиса.",
    placeholder: "Подробно описание на продукта предстои.",
  },
] as const;

export function getProductDetailBySlug(slug: string) {
  return PRODUCT_DETAIL_PAGES.find((item) => item.slug === slug);
}
