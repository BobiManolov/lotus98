/**
 * Пренасочвания от старите адреси – подават се на Next.js в next.config.ts.
 * Проверяват се със scripts/check-redirects.mjs (виж README).
 */

/** Страницата с проекти. Ако стане /proekti, смени адреса тук и добави ["/galeriya", GALLERY_PATH]. */
export const GALLERY_PATH = "/galeriya";

/** Адреси от предишни версии на новия сайт. */
const NEW_SITE: [from: string, to: string][] = [
  ["/tseni", "/prices"],
  ["/spetsialni-oferti", "/prices"],
  ["/prices/komarnitsi", "/prices/komarnici"],
  ["/prices/komarnici-kalkulator", "/prices/komarnici"],
];

/**
 * Адреси от стария lotos98.eu. Важи първото съвпадение, затова по-конкретните
 * адреси стоят преди тези с „:path*“. Крайният адрес е винаги истинска страница,
 * а не друго пренасочване.
 */
const OLD_SITE: [from: string, to: string][] = [
  ["/за-нас/галерия", GALLERY_PATH],
  ["/за-нас", "/za-nas"],
  ["/защо-лотос-98", "/za-nas"],
  ["/информация", "/za-nas"],
  ["/качество", "/za-nas"],

  ["/услуги", "/uslugi"],
  ["/консултация", "/uslugi"],
  ["/оглед", "/uslugi"],
  ["/доставка-и-монтаж", "/uslugi"],
  ["/демонтаж-и-извозване", "/uslugi"],
  ["/гаранционно-обслужване", "/uslugi"],
  ["/срок", "/uslugi"],

  // Адресът на анкетната карта е напечатан в договорите – не го махай.
  ["/garanciya/гаранция", "/dopalnitelna-garantsiya"],
  ["/garanciya/инструкция-за-есплоатация", "/statii/pochistvane-na-pvc-dograma"],
  // Така, без „я“, е изписан в договорите.
  ["/garanciya/инструкци-за-есплоатация", "/statii/pochistvane-na-pvc-dograma"],
  ["/garanciya/сертификати", "/za-nas"],
  ["/garanciya/:path*", "/uslugi"],

  ["/продукти/pvc-дограма/обков", "/statii/obkov-za-dograma"],
  ["/продукти/pvc-дограма/pvc-дограма-цени", "/prices/pvc-dograma"],
  ["/продукти/pvc-дограма/:path*", "/produkti/pvc-dograma"],
  ["/продукти/алуминиева-дограма/:path*", "/produkti/aluminieva-dograma"],
  ["/продукти/комарници/внимание-при-поръчка-на-комарници", "/statii/komarnitsi"],
  ["/продукти/комарници/:path*", "/produkti/komarnitsi"],
  ["/продукти/поли-первази-и-козирки", "/produkti/pervazi-i-kozirki"],
  ["/продукти/вътрешни-щори", "/produkti/vatreshni-shtori"],
  ["/продукти/стъклопакети", "/produkti/staklopaketi"],
  ["/продукти", "/produkti"],
  ["/цветове", "/produkti/pvc-dograma"],

  ["/цени/pvc-дограма-цени/:path*", "/prices/pvc-dograma"],
  ["/цени/цени-на-pvc-врати", "/prices/pvc-dograma"],
  ["/цени/алуминиеви-врати-цени/:path*", "/prices/al-dograma"],
  ["/цени/ал-плъзгаща-се-дограма-цени", "/prices/al-dograma"],
  ["/цени/цени-на-комарници", "/prices/komarnici"],
  ["/цени/цени-на-первази-поли", "/prices/pervazi"],
  ["/цени/вътрешни-хоризонтални-щори-цени", "/prices/shtori"],
  ["/цени/стъклопакети", "/prices/staklopaketi"],
  ["/цени/калкулатор", "/pvc-kalkulator"],
  ["/цени/:path*", "/prices"],
  ["/специални-оферти", "/prices"],
  ["/промоции", "/prices"],

  ["/галерия/:path*", GALLERY_PATH],

  ["/contacts", "/kontakti"],
  // Не е в стария sitemap, но към него водят линкове в активните реклами в Google.
  ["/контакти", "/kontakti"],
  ["/заяви-безплатен-оглед", "/kontakti"],
  ["/контактиom89", "/kontakti"],
  ["/пишете-ни-сега", "/kontakti"],

  ["/privacy-policy", "/politika-za-poveritelnost"],
  ["/cookie-policy", "/politika-za-biskvitki"],
  ["/terms-of-use", "/usloviya-za-polzvane"],
];

/** encodeURI е задължително: Next.js не хваща адреси, написани направо на кирилица. */
export const REDIRECTS = [...NEW_SITE, ...OLD_SITE].map(([from, to]) => ({
  source: encodeURI(from),
  destination: to,
  permanent: true,
}));
