/**
 * Проверява дали старите адреси стигат до правилната нова страница.
 *
 *   npm run check:redirects                               (локално, след npm run build и npm start)
 *   npm run check:redirects -- https://lotus98.vercel.app
 *
 * Всеки адрес се пробва на кирилица и кодиран (%D0… и %d0…), с и без „/“ накрая,
 * без параметри и с gclid и UTM. Грешка е, ако: крайната страница е друга или не
 * връща 200, пренасочванията са повече от нужните или не са постоянни (308), има кръг
 * или параметрите се губят. Нужно е най-много 1 (0, ако адресът е самата страница) и още 1 за „/“ накрая.
 */
import http from "node:http";
import https from "node:https";
import { GALLERY_PATH } from "../src/content/redirects.ts";

const BASE = new URL(process.argv[2] ?? "http://localhost:3000").origin;
const QUERY = "?gclid=Test_123-abc&utm_source=google&utm_medium=cpc&utm_campaign=dograma%20sofia";

const PVC_CARE = "/statii/pochistvane-na-pvc-dograma";

/**
 * Всички адреси от sitemap.xml на стария сайт (26.12.2026), изписаният в договорите
 * и тези от рекламите в Google. Нови от Search Console се добавят тук.
 */
const OLD_URLS = {
  "/": "/",
  "/contacts": "/kontakti",
  "/контакти": "/kontakti",
  "/cookie-policy": "/politika-za-biskvitki",
  "/privacy-policy": "/politika-za-poveritelnost",
  "/terms-of-use": "/usloviya-za-polzvane",
  "/garanciya": "/uslugi",
  "/garanciya/гаранция": "/dopalnitelna-garantsiya",
  "/garanciya/инструкция-за-есплоатация": PVC_CARE,
  "/garanciya/инструкци-за-есплоатация": PVC_CARE,
  "/garanciya/сертификати": "/za-nas",
  "/галерия": GALLERY_PATH,
  "/галерия/al-vrati": GALLERY_PATH,
  "/галерия/al-vrati/алуминиеви-врати": GALLERY_PATH,
  "/галерия/al-vrati/снимки-на-изрязан-панел-врата-с-желязна-каса": GALLERY_PATH,
  "/галерия/pvc-дограма": GALLERY_PATH,
  "/галерия/комарници": GALLERY_PATH,
  "/галерия/нестандартни-прозорци": GALLERY_PATH,
  "/галерия/плъзгане": GALLERY_PATH,
  "/галерия/прозорче-за-ревизия": GALLERY_PATH,
  "/галерия/търговско-обзавеждане": GALLERY_PATH,
  "/галерия/фолксваген": GALLERY_PATH,
  "/за-нас/галерия": GALLERY_PATH,
  // От предишната версия на новия сайт.
  "/proekti": GALLERY_PATH,
  // Самата страница – не бива да пренасочва никъде.
  "/galeriya": GALLERY_PATH,
  "/за-нас": "/za-nas",
  "/защо-лотос-98": "/za-nas",
  "/информация": "/za-nas",
  "/качество": "/za-nas",
  "/услуги": "/uslugi",
  "/консултация": "/uslugi",
  "/оглед": "/uslugi",
  "/доставка-и-монтаж": "/uslugi",
  "/демонтаж-и-извозване": "/uslugi",
  "/гаранционно-обслужване": "/uslugi",
  "/срок": "/uslugi",
  "/заяви-безплатен-оглед": "/kontakti",
  "/контактиom89": "/kontakti",
  "/пишете-ни-сега": "/kontakti",
  "/продукти": "/produkti",
  "/продукти/pvc-дограма": "/produkti/pvc-dograma",
  "/продукти/pvc-дограма/pvc-дограма-цени": "/prices/pvc-dograma",
  "/продукти/pvc-дограма/pvc-профили": "/produkti/pvc-dograma",
  "/продукти/pvc-дограма/pvc-профили/алупласт": "/produkti/pvc-dograma",
  "/продукти/pvc-дограма/pvc-профили/вива-пласт": "/produkti/pvc-dograma",
  "/продукти/pvc-дограма/обков": "/statii/obkov-za-dograma",
  "/продукти/алуминиева-дограма": "/produkti/aluminieva-dograma",
  "/продукти/алуминиева-дограма/ал-профили": "/produkti/aluminieva-dograma",
  "/продукти/алуминиева-дограма/ал-профили/lenox": "/produkti/aluminieva-dograma",
  "/продукти/алуминиева-дограма/ал-профили/алтест": "/produkti/aluminieva-dograma",
  "/продукти/алуминиева-дограма/алуминиеви-врати": "/produkti/aluminieva-dograma",
  "/продукти/алуминиева-дограма/плъзгаща-се-дограма": "/produkti/aluminieva-dograma",
  "/продукти/вътрешни-щори": "/produkti/vatreshni-shtori",
  "/продукти/комарници": "/produkti/komarnitsi",
  "/продукти/комарници/внимание-при-поръчка-на-комарници": "/statii/komarnitsi",
  "/продукти/поли-первази-и-козирки": "/produkti/pervazi-i-kozirki",
  "/продукти/стъклопакети": "/produkti/staklopaketi",
  "/цветове": "/produkti/pvc-dograma",
  "/цени": "/prices",
  "/цени/pvc-дограма-цени": "/prices/pvc-dograma",
  "/цени/pvc-дограма-цени/цени-с-троен-стъклопакет": "/prices/pvc-dograma",
  "/цени/цени-на-pvc-врати": "/prices/pvc-dograma",
  "/цени/алуминиеви-врати-цени": "/prices/al-dograma",
  "/цени/алуминиеви-врати-цени/бели-алуминиеви-врати-с-термопанел-без-монтаж": "/prices/al-dograma",
  "/цени/ал-плъзгаща-се-дограма-цени": "/prices/al-dograma",
  "/цени/цени-на-комарници": "/prices/komarnici",
  "/цени/цени-на-первази-поли": "/prices/pervazi",
  "/цени/вътрешни-хоризонтални-щори-цени": "/prices/shtori",
  "/цени/стъклопакети": "/prices/staklopaketi",
  "/цени/калкулатор": "/pvc-kalkulator",
  "/цени/ценови-асистент-ии": "/prices",
  "/специални-оферти": "/prices",
  "/промоции": "/prices",
};

/** Една заявка без следване на пренасочването. Кирилицата се кодира от URL, както в адресната лента на браузъра. */
function get(url) {
  const { protocol, hostname, port, pathname, search } = url;
  const client = protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    client
      .get({ hostname, port, path: pathname + search, timeout: 30_000 }, (res) => {
        res.resume();
        resolve({ status: res.statusCode, location: res.headers.location });
      })
      .on("timeout", function onTimeout() {
        this.destroy(new Error("няма отговор 30 секунди"));
      })
      .on("error", reject);
  });
}

async function check(path, expected, query) {
  const maxRedirects = (decodeURI(path).replace(/\/$/, "") === expected.replace(/\/$/, "") ? 0 : 1) + (path !== "/" && path.endsWith("/") ? 1 : 0);
  const problems = [];
  const seen = new Set();
  let url = new URL(path + query, BASE);
  let redirects = 0;
  let status;

  for (;;) {
    const response = await get(url);
    status = response.status;
    if (status < 300 || status >= 400 || !response.location) break;
    if (status !== 308) problems.push(`код ${status} вместо 308`);
    redirects += 1;
    const target = new URL(response.location, url);
    if (target.origin !== BASE) {
      problems.push(`излиза към ${target.origin}`);
      break;
    }
    seen.add(url.href);
    if (seen.has(target.href) || redirects > 10) {
      problems.push("върти се в кръг");
      break;
    }
    url = target;
  }

  if (redirects > maxRedirects) problems.push(`${redirects} пренасочвания`);
  if (status !== 200) problems.push(`код ${status}`);
  if (url.pathname !== expected) problems.push(`очаквано ${expected}`);
  const sent = new URLSearchParams(query).toString();
  if (url.searchParams.toString() !== sent) problems.push(`параметри „${url.search}“`);
  return { final: url.pathname, status, redirects, problems };
}

function variants(path) {
  const encoded = encodeURI(path);
  const lower = encoded.replace(/%[0-9A-F]{2}/g, (code) => code.toLowerCase());
  const spellings = [...new Set([path, encoded, lower])];
  return path === "/" ? spellings : spellings.flatMap((item) => [item, `${item}/`]);
}

let checks = 0;
const failures = [];
const rows = [];

for (const [path, expected] of Object.entries(OLD_URLS)) {
  const cases = variants(path).flatMap((variant) => ["", QUERY].map((query) => [variant, query]));
  const results = await Promise.all(
    cases.map(async ([variant, query]) => {
      try {
        return { address: variant + query, ...(await check(variant, expected, query)) };
      } catch (error) {
        return { address: variant + query, final: "–", status: "–", redirects: 0, problems: [error.message] };
      }
    }),
  );
  checks += results.length;
  const failed = results.filter((result) => result.problems.length > 0);
  failures.push(...failed);
  const shown = failed[0] ?? results[0];
  const most = Math.max(...results.map((result) => result.redirects));
  rows.push(`| ${path} | ${shown.final} | ${shown.status} | ${most} | ${failed.length ? "ГРЕШКА" : "да"} |`);
}

console.log(`Проверка на ${BASE}\n`);
console.log("| Стар адрес | Краен адрес | Код | Най-много пренасочвания | Наред |");
console.log("| --- | --- | --- | --- | --- |");
console.log(rows.join("\n"));
console.log(`\n${rows.length} адреса, ${checks} проверки, ${failures.length} грешки.`);
for (const { address, problems } of failures) console.log(`✗ ${address}: ${problems.join("; ")}`);
process.exitCode = failures.length ? 1 : 0;
