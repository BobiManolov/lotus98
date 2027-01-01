import Image from "next/image";
import Link from "next/link";
import { CurrentYear } from "@/components/CurrentYear";
import { CookieSettingsLink } from "@/components/CookieSettingsButton";
import { LEGAL_GUARANTEE, LEGAL_LABELS, LEGAL_ROUTES } from "@/content/legal";
import { CONTACTS, PRODUCT_CATEGORIES, PVC_CALCULATOR_PATH, SITE } from "@/content/site";

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
      />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

type FooterLink = { href: string; label: string };

const USEFUL: readonly FooterLink[] = [
  { href: "/prices", label: "Цени" },
  { href: PVC_CALCULATOR_PATH, label: "Калкулатор за дограма" },
  { href: "/prices/komarnici#kalkulator", label: "Калкулатор за комарници" },
  { href: "/statii", label: "Статии" },
  { href: "/chesto-zadavani-vaprosi", label: "Често задавани въпроси" },
  { href: "/dopalnitelna-garantsiya", label: "Допълнителна гаранция" },
];

const COMPANY: readonly FooterLink[] = [
  { href: "/za-nas", label: "За нас" },
  { href: "/uslugi", label: "Услуги" },
  { href: "/galeriya", label: "Галерия" },
  { href: "/kontakti", label: "Контакти" },
];

const PRODUCTS: readonly FooterLink[] = PRODUCT_CATEGORIES.map(({ href, title }) => ({ href, label: title }));

const LOCATIONS = [
  { name: "Офис – София, Лозенец", ...CONTACTS.officeLozenets },
  { name: "Цех – Горни Лозен", ...CONTACTS.production },
];

const HEADING = "text-sm font-bold uppercase tracking-[0.1em] text-white";
/** Редовете са с височина поне 32 px, за да се улучват с пръст. */
const LINK = "inline-flex min-h-8 items-center py-1 text-white/85 transition-colors hover:text-white hover:underline";
const LEGAL_LINK = "inline-flex min-h-9 items-center text-white/75 transition-colors hover:text-white hover:underline lg:min-h-7";

const telHref = (phone: string) => `tel:+359${phone.replace(/\s/g, "").slice(1)}`;

function LinkGroup({ title, links, className, listClassName = "" }: { title: string; links: readonly FooterLink[]; className?: string; listClassName?: string }) {
  return (
    <nav className={className} aria-label={title}>
      <p className={HEADING}>{title}</p>
      <ul className={`mt-3 gap-x-6 text-base leading-snug ${listClassName}`}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-brand-900 text-white">
      {/* Телефон: две колони с линкове, а при едър шрифт – една. От 1280 px всичко е на един ред. */}
      <div className="mx-auto grid max-w-7xl grid-cols-[repeat(auto-fit,minmax(max(8.25rem,40%),1fr))] gap-x-6 gap-y-10 px-4 py-12 sm:px-6 md:grid-cols-6 lg:px-10 lg:py-14 xl:grid-cols-[1.12fr_0.92fr_1.12fr_0.55fr_1.35fr] xl:gap-x-7 xl:px-12">
        <div className="col-span-full md:col-span-2 xl:col-span-1">
          <Link
            href="/"
            className="inline-flex w-fit items-center rounded-xl bg-white px-3.5 py-2.5 shadow-sm ring-1 ring-white/15 transition-opacity duration-300 hover:opacity-90"
          >
            <Image src="/images/logo/logo-new.png" alt={SITE.name} width={200} height={48} className="h-10 w-auto" sizes="200px" />
          </Link>
          <p className="mt-5 text-base leading-relaxed text-white/85">
            Над 25 години опит.
            <br />
            Безкомпромисно качество.
          </p>
          <div className="mt-4 flex flex-col text-base font-semibold">
            <a href={telHref(CONTACTS.officeLozenets.phones[0])} className="inline-flex min-h-9 items-center gap-2.5 hover:underline">
              <PhoneIcon className="h-5 w-5 shrink-0 text-white/80" />
              {CONTACTS.officeLozenets.phones[0]}
            </a>
            <a href={`mailto:${CONTACTS.officeLozenets.email}`} className="inline-flex min-h-9 items-center gap-2.5 hover:underline">
              <MailIcon className="h-5 w-5 shrink-0 text-white/80" />
              {CONTACTS.officeLozenets.email}
            </a>
          </div>
        </div>

        <LinkGroup title="Продукти" links={PRODUCTS} className="md:order-3 md:col-span-2 xl:order-none xl:col-span-1" />
        <LinkGroup title="Полезно" links={USEFUL} className="md:order-3 md:col-span-2 xl:order-none xl:col-span-1" />
        <LinkGroup
          title="Фирмата"
          links={COMPANY}
          className="col-span-full md:order-3 md:col-span-2 xl:order-none xl:col-span-1"
          listClassName="grid grid-cols-[repeat(auto-fit,minmax(max(8.25rem,40%),1fr))] md:block"
        />

        <div className="col-span-full md:order-2 md:col-span-4 xl:order-none xl:col-span-1">
          <p className={HEADING}>Работно време</p>
          <div className="mt-4 grid gap-6 text-base leading-relaxed text-white/85 sm:grid-cols-2 xl:grid-cols-1">
            {LOCATIONS.map((location) => (
              <div key={location.name}>
                <p className="font-semibold text-white">{location.name}</p>
                <p>{location.hoursShort}</p>
                <p>{location.addressShort}</p>
                {location.phones.map((phone) => (
                  <a key={phone} href={telHref(phone)} className="mr-4 inline-flex min-h-8 items-center whitespace-nowrap font-semibold text-white hover:underline">
                    {phone}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Подравнено е вляво, за да не влиза под кръглите бутони. На телефон те стоят под текста. */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 pb-[92px] pt-5 text-sm sm:px-6 lg:px-10 lg:pb-6 lg:pr-52 xl:pl-12">
          <nav className="flex flex-wrap gap-x-6" aria-label="Правна информация">
            <Link href={LEGAL_ROUTES.privacy} className={LEGAL_LINK}>
              {LEGAL_LABELS.privacy}
            </Link>
            <Link href={LEGAL_ROUTES.terms} className={LEGAL_LINK}>
              {LEGAL_LABELS.terms}
            </Link>
            <Link href={LEGAL_GUARANTEE.href} className={LEGAL_LINK}>
              {LEGAL_GUARANTEE.label}
            </Link>
            <Link href={LEGAL_ROUTES.cookies} className={LEGAL_LINK}>
              {LEGAL_LABELS.cookies}
            </Link>
            <CookieSettingsLink className={LEGAL_LINK} />
          </nav>
          <p className="mt-3 leading-relaxed text-white/75">
            © <CurrentYear buildYear={new Date().getFullYear()} /> {SITE.name}. Всички права запазени.{" "}
            <span className="block sm:inline">
              ЕИК {SITE.eik} · ДДС № {SITE.vat}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
