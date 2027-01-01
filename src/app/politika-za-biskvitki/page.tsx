import {
  LegalPageLayout,
  LegalHeading,
  LegalLink,
  LegalList,
  LegalParagraph,
} from "@/components/LegalPageLayout";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { CONSENT_OPTIONS, COOKIE_ROWS, LEGAL_LABELS, LEGAL_ROUTES, LEGAL_UPDATED, type CookieRow } from "@/content/legal";
import { CONTACTS } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/politika-za-biskvitki");

const CATEGORY_STYLES: Record<CookieRow["category"], string> = {
  Необходими: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Статистика: "bg-sky-50 text-sky-800 ring-sky-200",
  Реклама: "bg-amber-50 text-amber-900 ring-amber-200",
  "Карти на Google": "bg-violet-50 text-violet-800 ring-violet-200",
};

export default function CookiePolicyPage() {
  const email = CONTACTS.officeLozenets.email;

  return (
    <LegalPageLayout
      title="Политика за бисквитки"
      subtitle="Какво представляват бисквитките, кои използваме и как да промените избора си."
      updated={LEGAL_UPDATED.cookies}
    >
      <LegalParagraph>
        Бисквитките („cookies“) са малки текстови файлове, които уебсайтовете запазват във Вашия
        браузър. Те се използват, за да работи сайтът правилно, да запомни Вашите настройки или да
        събира статистика. Подобни технологии са localStorage, sessionStorage и вграденото съдържание от
        трети страни.
      </LegalParagraph>
      <LegalParagraph>
        Без Вашето съгласие използваме само необходимото, за да работи сайтът. Останалото е от Google и
        се зарежда само ако го разрешите. Можете да изберете всяко поотделно:
      </LegalParagraph>
      <LegalList
        items={CONSENT_OPTIONS.map(({ id, title, text }) => (
          <span key={id}>
            <strong className="font-semibold text-slate-900">{title}</strong> – {text}
          </span>
        ))}
      />
      <LegalParagraph>
        Можете да промените избора си по всяко време чрез линка{" "}
        <span className="font-semibold text-slate-900">„Настройки на бисквитките“</span> във футъра
        на сайта или с бутона по-долу.
      </LegalParagraph>

      <LegalHeading>Какво използваме</LegalHeading>

      {/* Таблица за десктоп */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-slate-200 sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-brand-900 text-white">
              <th className="px-3 py-3 font-semibold">Име и вид</th>
              <th className="px-3 py-3 font-semibold">Доставчик</th>
              <th className="px-3 py-3 font-semibold">Предназначение</th>
              <th className="px-3 py-3 font-semibold">Срок</th>
            </tr>
          </thead>
          <tbody>
            {COOKIE_ROWS.map((row) => (
              <tr key={row.name} className="odd:bg-white even:bg-slate-50">
                <td className="border-b border-slate-100 px-3 py-3 font-semibold text-slate-900">
                  {row.name}
                  <span
                    className={`mt-1.5 flex w-fit whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${CATEGORY_STYLES[row.category]}`}
                  >
                    {row.category}
                  </span>
                </td>
                <td className="border-b border-slate-100 px-3 py-3 text-slate-700">{row.provider}</td>
                <td className="border-b border-slate-100 px-3 py-3 text-slate-700">{row.purpose}</td>
                <td className="border-b border-slate-100 px-3 py-3 text-slate-700">{row.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Карти за мобилен изглед */}
      <div className="mt-4 space-y-3 sm:hidden">
        {COOKIE_ROWS.map((row) => (
          <div key={row.name} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">{row.name}</span>
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${CATEGORY_STYLES[row.category]}`}
              >
                {row.category}
              </span>
            </div>
            <dl className="mt-3 space-y-1.5 text-base">
              <div>
                <dt className="inline font-medium text-slate-500">Доставчик: </dt>
                <dd className="inline text-slate-700">{row.provider}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-slate-500">Предназначение: </dt>
                <dd className="inline text-slate-700">{row.purpose}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-slate-500">Срок: </dt>
                <dd className="inline text-slate-700">{row.duration}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <LegalHeading>Управление на съгласието</LegalHeading>
      <LegalParagraph>
        Докато не изберете, а и ако изберете „Само необходими“, не зареждаме нищо от Google и не му
        изпращаме данни. Вместо картата показваме връзка, с която можете да отворите адреса направо в
        Google Карти, ако сами решите. Изключение са видеата в страница „Галерия“: ако пуснете някое, то се
        зарежда от YouTube (youtube-nocookie.com), Google получава Вашия IP адрес и данни за браузъра Ви и
        може да запише данни в него.
      </LegalParagraph>
      <LegalParagraph>
        Ако оттеглите съгласието си за статистика или реклама, изтриваме съответните бисквитки на
        Google, записани от нашия сайт, и презареждаме страницата, за да спрем услугата. Бисквитките,
        които Google пази на своите сайтове (например google.com и doubleclick.net), не можем да
        изтрием. Можете да го направите от браузъра си или от{" "}
        <LegalLink href="https://myadcenter.google.com/">настройките за реклами на Google</LegalLink>.
      </LegalParagraph>
      <LegalParagraph>
        Помним избора Ви 12 месеца. Ще Ви попитаме отново и ако започнем да използваме нещо ново. Повече
        за данните, които Google получава, има в{" "}
        <LegalLink href={LEGAL_ROUTES.privacy}>{LEGAL_LABELS.privacy}</LegalLink>.
      </LegalParagraph>
      <div className="mt-5">
        <CookieSettingsButton />
      </div>

      <LegalHeading>Управление през браузъра</LegalHeading>
      <LegalParagraph>
        Можете също да изтриете или блокирате бисквитките от настройките на Вашия браузър. Имайте
        предвид, че блокирането на всички бисквитки може да наруши работата на някои сайтове.
      </LegalParagraph>
      <LegalParagraph>
        При въпроси относно тази политика ни пишете на{" "}
        <a href={`mailto:${email}`} className="text-accent-dark underline hover:text-brand-800">
          {email}
        </a>
        .
      </LegalParagraph>
    </LegalPageLayout>
  );
}
