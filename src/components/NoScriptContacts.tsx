import { CONTACTS } from "@/content/site";

const { phones, email } = CONTACTS.officeLozenets;

/** Вижда се само при изключен JavaScript: формата и калкулаторите тогава не работят. */
export function NoScriptContacts({ what }: { what: string }) {
  return (
    <noscript>
      <p className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-base font-semibold leading-relaxed text-amber-900">
        {what} работи само с включен JavaScript. Обадете се на{" "}
        <a href={`tel:+359${phones[0].replace(/\s/g, "").slice(1)}`} className="underline underline-offset-4">
          {phones[0]}
        </a>{" "}
        или пишете на{" "}
        <a href={`mailto:${email}`} className="underline underline-offset-4">
          {email}
        </a>
        .
      </p>
    </noscript>
  );
}
