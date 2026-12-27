import { CONTACTS, SITE } from "@/content/site";
import type { Article } from "@/data/articles";

const url = (path: string) => new URL(path, SITE.url).toString();
const ORGANIZATION_ID = url("/#organization");
const LOGO = url("/images/logo/logo-new.png");

/** "0894 724 164" → "+359894724164" */
const internationalPhone = (phone: string) => `+359${phone.replace(/\s/g, "").slice(1)}`;

/** Един обект на фирмата. Всичко се извежда от CONTACTS, за да се сменя само там. */
function location(
  id: string,
  contact: (typeof CONTACTS)["officeLozenets" | "production"],
) {
  const [cityLine, streetLine] = contact.addressLines;
  // Първият ред е във вида "София 1421, кв. Лозенец" или "София 1151, с. Лозен".
  const [, city, postalCode, district] = cityLine.match(/^(.+?) (\d{4}), (.+)$/) ?? [];
  const isVillage = district?.startsWith("с. ");
  const [latitude, longitude] = contact.gps.split(";").map((v) => Number(v.trim()));
  const [opens, closes] = contact.hours.match(/\d{2}:\d{2}/g) ?? [];

  return {
    "@type": "HomeAndConstructionBusiness",
    "@id": url(`/kontakti#${id}`),
    name: `${SITE.name} – ${contact.title}`,
    url: url("/kontakti"),
    image: LOGO,
    telephone: contact.phones.map(internationalPhone),
    email: contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: isVillage ? streetLine : `${district}, ${streetLine}`,
      addressLocality: isVillage ? district : city,
      addressRegion: city,
      postalCode,
      addressCountry: "BG",
    },
    geo: { "@type": "GeoCoordinates", latitude, longitude },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens,
      closes,
    },
  };
}

export function companyJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    url: url("/"),
    logo: LOGO,
    description: SITE.description,
    telephone: internationalPhone(CONTACTS.officeLozenets.phones[0]),
    email: CONTACTS.officeLozenets.email,
    vatID: SITE.vat,
    department: [
      location("ofis-lozenets", CONTACTS.officeLozenets),
      location("baza-gorni-lozen", CONTACTS.production),
    ],
  };
}

export function articleJsonLd(article: Article) {
  const publisher = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    url: url("/"),
    logo: LOGO,
  };

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: url(article.image),
    inLanguage: "bg",
    mainEntityOfPage: url(`/statii/${article.slug}`),
    author: publisher,
    publisher,
  };
}
