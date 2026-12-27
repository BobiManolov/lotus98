/**
 * Полетата и правилата на формата за запитване.
 * Ползват се и от формата (ContactForm), и от сървъра (/api/kontakti), за да не се разминават.
 */

export const INTERESTS = [
  "PVC дограма",
  "Алуминиева дограма",
  "Комарници",
  "Первази",
  "Щори",
  "Стъклопакети",
  "Друго",
] as const;

/** Събитие в браузъра след успешно изпратено запитване. Не съдържа лични данни. */
export const CONTACT_FORM_SUBMIT_EVENT = "contact_form_submit";
/** Откъде идва запитването: написано направо във формата или с оферта от калкулатора. */
export type InquirySource = "contact_form" | "calculator";
export type ContactFormSubmitDetail = { interest: string | null; source: InquirySource };

// ── Защита от ботове ─────────────────────────────────────────────────────────

/** Скрито поле. Хората не го виждат, а ботовете го попълват. */
export const TRAP_FIELD = "website";
/** Колко милисекунди е била отворена формата. */
export const ELAPSED_FIELD = "elapsed";
/** По-бързо от това формата се попълва само от бот. */
export const MIN_FILL_MS = 3000;

export function looksLikeBot(trap: string, elapsed: string): boolean {
  return trap !== "" || !(Number(elapsed) >= MIN_FILL_MS);
}

// ── Проверка на полетата ─────────────────────────────────────────────────────

/** Дълга оферта с 30 позиции е около 12 000 знака, така че има голям запас. */
export const MAX_MESSAGE_LENGTH = 100_000;
const MAX_LINE_LENGTH = 200;

export type ContactFields = { name: string; email: string; phone: string; interest: string; message: string };
export type ContactFieldErrors = Partial<Record<keyof ContactFields, string>>;

/** Чете полетата. Нов ред остава само в съобщението. */
export function readContactFields(form: FormData): ContactFields {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const line = (key: string) => text(key).replace(/\s+/g, " ");
  return {
    name: line("name"),
    email: line("email"),
    phone: line("phone"),
    interest: line("interest"),
    message: text("message"),
  };
}

/**
 * Липсва ли цифра. Мобилните у нас са с 10 цифри (0888 123 456), а най-късите стационарни – с 9 (02 123 45 67).
 * Повече цифри са позволени: чужд номер или два номера в едно поле.
 */
function isShortPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "").replace(/^(00)?359/, "0");
  return digits.length < (/^08[789]/.test(digits) ? 10 : 9);
}

export function validateContact(fields: ContactFields): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const { name, email, phone, interest, message } = fields;

  if (!name) errors.name = "Моля, напишете името си.";
  else if (name.length > MAX_LINE_LENGTH) errors.name = "Името е твърде дълго.";

  if (!phone && !email) {
    errors.phone = "Моля, оставете телефон или имейл, за да можем да ви отговорим.";
  } else {
    if (phone && (phone.length > MAX_LINE_LENGTH || isShortPhone(phone))) {
      errors.phone = "Моля, проверете телефона. Пример: 0888 123 456.";
    }
    if (email && (email.length > MAX_LINE_LENGTH || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email))) {
      errors.email = "Моля, проверете имейла. Пример: ime@abv.bg.";
    }
  }

  if (interest && !(INTERESTS as readonly string[]).includes(interest)) errors.interest = "Моля, изберете от списъка.";

  if (!message) errors.message = "Моля, напишете съобщение.";
  else if (message.length > MAX_MESSAGE_LENGTH) errors.message = "Съобщението е твърде дълго. Моля, съкратете го.";

  return errors;
}
