import type { Metadata } from "next";
import {
  LegalPageLayout,
  LegalHeading,
  LegalParagraph,
} from "@/components/LegalPageLayout";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { COOKIE_ROWS } from "@/content/legal";
import { CONTACTS, SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Политика за бисквитки",
  description: `Какви бисквитки използва ${SITE.name}, за какво служат и как да промените избора си.`,
};

const CATEGORY_STYLES: Record<string, string> = {
  Необходими: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Аналитични: "bg-sky-50 text-sky-800 ring-sky-200",
  Маркетингови: "bg-amber-50 text-amber-900 ring-amber-200",
};

export default function CookiePolicyPage() {
  const email = CONTACTS.officeLozenets.email;

  return (
    <LegalPageLayout
      title="Политика за бисквитки"
      subtitle="Какво представляват бисквитките, кои използваме и как да промените избора си."
    >
      <LegalParagraph>
        Бисквитките („cookies“) са малки текстови файлове, които уебсайтовете запазват във Вашия
        браузър. Те се използват, за да работи сайтът правилно, да запомни Вашите настройки или да
        събира статистика. Подобни технологии са localStorage и вградените съдържания от трети
        страни.
      </LegalParagraph>
      <LegalParagraph>
        Този сайт е направен така, че да използва възможно най-малко бисквитки. Не използваме
        аналитични системи и рекламни пиксели. Единственото съдържание от трета страна е вградената
        карта на Google в страница „Контакти“ — тя се зарежда само след Вашето изрично съгласие.
      </LegalParagraph>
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
              <th className="px-4 py-3 font-semibold">Име</th>
              <th className="px-4 py-3 font-semibold">Доставчик</th>
              <th className="px-4 py-3 font-semibold">Предназначение</th>
              <th className="px-4 py-3 font-semibold">Вид</th>
              <th className="px-4 py-3 font-semibold">Срок</th>
            </tr>
          </thead>
          <tbody>
            {COOKIE_ROWS.map((row) => (
              <tr key={row.name} className="odd:bg-white even:bg-slate-50">
                <td className="border-b border-slate-100 px-4 py-3 font-semibold text-slate-900">
                  {row.name}
                </td>
                <td className="border-b border-slate-100 px-4 py-3 text-slate-700">{row.provider}</td>
                <td className="border-b border-slate-100 px-4 py-3 text-slate-700">{row.purpose}</td>
                <td className="border-b border-slate-100 px-4 py-3">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${CATEGORY_STYLES[row.category]}`}
                  >
                    {row.category}
                  </span>
                </td>
                <td className="border-b border-slate-100 px-4 py-3 text-slate-700">{row.duration}</td>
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
            <dl className="mt-3 space-y-1.5 text-sm">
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
        Ако изберете „Само необходими“, вградената карта на Google не се зарежда и към Google не се
        изпращат данни. Вместо картата показваме връзка, с която можете да отворите адреса директно в
        Google Карти, ако сами решите.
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
