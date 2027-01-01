import type { Metadata } from "next";
import Link from "next/link";
import { CONTACTS } from "@/content/site";

export const metadata: Metadata = {
  title: "Страницата не е намерена",
};

const PHONE = CONTACTS.officeLozenets.phones[0];
const PHONE_HREF = `tel:+359${PHONE.replace(/\D/g, "").replace(/^0/, "")}`;

const secondaryButtonClass =
  "btn btn-secondary";

export default function NotFound() {
  return (
    <section data-own-phone className="flex min-h-[60vh] items-center justify-center px-4 py-16 sm:px-6">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Страницата не е намерена</h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Адресът може да е сменен или да има грешка в него. Изберете откъде да продължите или ни се обадете.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="btn btn-primary"
          >
            Начало
          </Link>
          <Link href="/produkti" className={secondaryButtonClass}>
            Продукти
          </Link>
          <Link href="/kontakti" className={secondaryButtonClass}>
            Контакти
          </Link>
        </div>
        <p className="mt-8 text-base text-slate-700">
          Телефон:{" "}
          <a href={PHONE_HREF} className="font-semibold text-accent-dark hover:underline">
            {PHONE}
          </a>
        </p>
      </div>
    </section>
  );
}
