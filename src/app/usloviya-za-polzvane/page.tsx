import { EuGuaranteeNotice } from "@/components/EuGuaranteeNotice";
import {
  LegalHeading,
  LegalLink,
  LegalList,
  LegalPageLayout,
  LegalParagraph,
  LegalSubheading,
} from "@/components/LegalPageLayout";
import { LEGAL_GUARANTEE, LEGAL_UPDATED } from "@/content/legal";
import { CONTACTS, SITE, WARRANTY } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/usloviya-za-polzvane");

const { officeLozenets, production } = CONTACTS;

const COMPANY_ROWS = [
  { label: "Фирма", value: SITE.name },
  { label: "ЕИК", value: SITE.eik },
  { label: "ДДС номер", value: SITE.vat },
  { label: "Адрес на управление", value: SITE.registeredAddress },
  { label: "Телефон", value: officeLozenets.phones.join(", ") },
  { label: "Имейл", value: officeLozenets.email },
] as const;

const COPYRIGHT_PARAGRAPHS = [
  "Всички материали, звуци, изображения, текстове, документи, търговски марки и останалите елементи, съдържащи се в този уебсайт, са собственост на Лотос 98 ООД и могат да бъдат използвани само с изричното му разрешение, съгласно защитата, предоставена от Закона за авторското право и сродните му права.",
  "Информацията, съдържаща се в този уебсайт, не може да бъде променяна, копирана, продавана, публикувана, прехвърляна или разпространявана по какъвто и да е начин без изричното разрешение на Лотос 98 ООД.",
  "Не се разрешава документ или информация, съдържащи звуци, изображения или текстове от този уебсайт, да бъдат продавани или разпространявани с цел печалба.",
] as const;

// Проверено на 22.12.2026 в ЗПЦСЦУПС (посл. изм. ДВ, бр. 87 от 2026 г.).
const LEGAL_RIGHTS = [
  "Отговаряме за всяко несъответствие на стоката с договора, което съществува при доставката и се прояви до 2 години след нея (чл. 31). Това важи и за стоки, изработени по поръчка (чл. 24), и за неправилен монтаж, когато монтажът е част от договора и е извършен от нас (чл. 29).",
  "Ако несъответствието се прояви до 1 година след доставката, по правило се приема, че е съществувало още при нея (чл. 32).",
  "Можете да изберете ремонт или замяна, освен ако избраното е невъзможно или би довело до непропорционално големи разходи (чл. 33).",
  "Ремонтът или замяната е безплатна и се извършва до 1 месец, след като ни уведомите. Когато е нужно, това включва демонтаж и повторен монтаж (чл. 34).",
  "Ако не приведем стоката в съответствие, както и в другите случаи по чл. 33, ал. 4, можете да поискате намаляване на цената или да развалите договора. Договорът не може да се развали при незначително несъответствие.",
] as const;

const CLAIM_STEPS = [
  "Подайте я до 2 години от доставката. Времето за ремонт или замяна не се брои в този срок (чл. 45).",
  <>
    Можете да я подадете устно или писмено: в офиса ({officeLozenets.addressShort}), в производствената
    база ({production.addressShort}) или на имейл{" "}
    <LegalLink href={`mailto:${officeLozenets.email}`}>{officeLozenets.email}</LegalLink>.
  </>,
  "Напишете или кажете какъв е проблемът, какво предпочитате – ремонт или замяна, и как да се свържем с Вас. Ако искате връщане на пари, посочете и сумата (чл. 43).",
  "Приложете касова бележка, фактура или друг документ за плащането, както и други документи по случая, ако имате (чл. 43).",
  "Ще впишем рекламацията в регистър и ще Ви дадем документ с номер и дата (чл. 47).",
] as const;

export default function TermsOfUsePage() {
  return (
    <LegalPageLayout
      title="Условия за ползване"
      subtitle="Кой стои зад сайта, как се ползва съдържанието му и какви са правата Ви при гаранция и рекламация."
      updated={LEGAL_UPDATED.terms}
    >
      <LegalHeading>1. Кой стои зад сайта</LegalHeading>
      <dl className="mt-4 space-y-2">
        {COMPANY_ROWS.map((row) => (
          <div key={row.label}>
            <dt className="inline font-semibold text-slate-900">{row.label}: </dt>
            <dd className="inline">{row.value}</dd>
          </div>
        ))}
      </dl>

      <LegalHeading>2. Съдържание и авторски права</LegalHeading>
      {COPYRIGHT_PARAGRAPHS.map((text) => (
        <LegalParagraph key={text.slice(0, 40)}>{text}</LegalParagraph>
      ))}

      <LegalHeading>3. Цени и калкулатори</LegalHeading>
      <LegalParagraph>
        Цените на сайта и сметките от калкулаторите са ориентировъчни. Важи писмената оферта, която
        изготвяме за Вашата поръчка.
      </LegalParagraph>

      <LegalHeading>4. Отговорност за сайта</LegalHeading>
      <LegalParagraph>
        Стараем се информацията на сайта да е вярна и актуална, но са възможни грешки, остарели данни
        или временни прекъсвания. Ако забележите неточност, моля, пишете ни. Не отговаряме за
        съдържанието на чужди сайтове, към които има връзки.
      </LegalParagraph>
      <LegalParagraph>
        Тези условия не изключват и не ограничават отговорност, която носим по закон, нито правата Ви
        като потребител.
      </LegalParagraph>

      <LegalHeading id={LEGAL_GUARANTEE.id}>5. Гаранция и рекламации</LegalHeading>
      <LegalParagraph>
        Правата по-долу са по Закона за предоставяне на цифрово съдържание и цифрови услуги и за
        продажба на стоки (ЗПЦСЦУПС). Те важат, ако сте потребител, тоест купувате като физическо лице
        извън търговска или професионална дейност.
      </LegalParagraph>

      <LegalSubheading>5.1 Законова гаранция – 2 години</LegalSubheading>
      <LegalList items={LEGAL_RIGHTS} />

      <LegalSubheading>5.2 Как се подава рекламация</LegalSubheading>
      <LegalList items={CLAIM_STEPS} />
      <LegalParagraph>
        Ако не сте доволни от решението ни, можете да подадете жалба до{" "}
        <LegalLink href="https://kzp.bg/">Комисията за защита на потребителите</LegalLink> или да се
        обърнете към съда.
      </LegalParagraph>

      <LegalSubheading>5.3 Търговска гаранция от Лотос 98</LegalSubheading>
      <LegalParagraph>
        {WARRANTY.commercial} Анкетната карта и какво да направите ще намерите в страница{" "}
        <LegalLink href={WARRANTY.extra.href}>„Допълнителна гаранция“</LegalLink>.
      </LegalParagraph>
      <LegalParagraph>
        Тази гаранция е отделна от законовата и не намалява правата Ви по закон (чл. 39 и 40). Можете
        да подадете рекламация по закона и когато търговската гаранция е изтекла, стига да не са минали
        2 години от доставката.
      </LegalParagraph>

      <LegalSubheading>5.4 Официално съобщение на ЕС за законовата гаранция</LegalSubheading>
      <div className="mt-4">
        <EuGuaranteeNotice />
      </div>
    </LegalPageLayout>
  );
}
