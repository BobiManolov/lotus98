"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useIsHydrated } from "@/components/useConsent";
import { LEGAL_ROUTES } from "@/content/legal";
import { CONTACTS, RESPONSE_TIME } from "@/content/site";
import {
  CONTACT_FORM_SUBMIT_EVENT,
  ELAPSED_FIELD,
  INTERESTS,
  MIN_FILL_MS,
  TRAP_FIELD,
  readContactFields,
  validateContact,
  type ContactFieldErrors,
  type ContactFields,
  type ContactFormSubmitDetail,
} from "@/lib/contactForm";
import {
  ACCEPT_ATTRIBUTE,
  MAX_FILES,
  MAX_TOTAL_SIZE,
  UPLOAD_ERRORS,
  formatFileSize,
  prepareFiles,
} from "@/lib/contactUpload";
import { clearInquiry, readInquiry, type Inquiry } from "@/lib/dogramaStorage";
import { shrinkImage } from "@/lib/shrinkImage";

const FIELD_CLASS =
  "mt-1 w-full scroll-mt-32 rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none ring-accent/30 transition placeholder:text-slate-500 focus:border-accent focus:ring-2 aria-invalid:border-red-500";

const LABEL_CLASS = "block text-sm font-medium text-slate-700";

const PHONE = CONTACTS.officeLozenets.phones[0];
const PHONE_HREF = `tel:+359${PHONE.replace(/\D/g, "").replace(/^0/, "")}`;

/** Подредени както във формата – при грешка фокусът отива на първото сгрешено поле. */
const FIELD_ORDER = ["name", "phone", "email", "interest", "message"] as const satisfies readonly (keyof ContactFields)[];

/** По-дълго от това сървърът не чака пощата. */
const SEND_TIMEOUT_MS = 70_000;

type Status = "idle" | "sending" | "sent" | "error";

/** `source` е избраният файл преди смаляването – по него познаваме, ако се избере пак. */
type PickedFile = { file: File; source: File };

function serverErrorText(status: number, error: unknown): string {
  if (error === "not_configured") return "Изпращането от сайта все още не е активирано. Моля, свържете се с нас директно.";
  if (typeof error === "string" && error) return error;
  // Тези два отговора идват от Vercel, преди заявката да стигне до нашия код.
  if (status === 429) return "Изпратени са твърде много запитвания за кратко време. Моля, опитайте отново след 10 минути.";
  if (status === 413) return UPLOAD_ERRORS.totalServer;
  return "Възникна грешка. Моля, опитайте отново.";
}

/**
 * Връща от колко време е отворена формата. Който идва с готова оферта от калкулатора,
 * може да натисне „Изпрати“ веднага – изчакваме вместо него, за да не го вземем за бот.
 */
async function waitMinFillTime(openedAt: number): Promise<number> {
  const early = MIN_FILL_MS + 100 - (Date.now() - openedAt);
  if (early > 0) await new Promise((resolve) => setTimeout(resolve, early));
  return Date.now() - openedAt;
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1 text-base leading-relaxed text-red-600">
      {text}
    </p>
  );
}

function PaperclipIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"
      />
    </svg>
  );
}

/** Застава на мястото на формата, за да не може да се пропусне, че запитването е изпратено. */
function SentNotice({ onNew }: { onNew: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Формата е по-висока от съобщението: без това на телефон екранът остава под него.
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="flex min-h-[26rem] flex-col items-center justify-center rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-6 text-center outline-none sm:p-10"
    >
      <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden>
        <circle cx="40" cy="40" r="40" className="fill-emerald-600" />
        <path className="sent-check" pathLength={1} d="M23 41.5 35 53.5 58 29" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Запитването е изпратено</h3>
      <p className="mt-3 max-w-md text-base text-balance text-slate-700">Благодарим Ви! Ще Ви отговорим до {RESPONSE_TIME}.</p>
      <p className="mt-1 max-w-md text-base text-balance text-slate-700">
        Ако е спешно, обадете се на{" "}
        <a className="whitespace-nowrap font-semibold text-accent-dark underline underline-offset-2" href={PHONE_HREF}>
          {PHONE}
        </a>
        .
      </p>
      <button type="button" onClick={onNew} className="btn btn-secondary mt-8">
        Ново запитване
      </button>
    </div>
  );
}

/** Ако клиентът идва от калкулатора, формата се попълва с офертата му. */
export function ContactForm() {
  const hydrated = useIsHydrated();
  return <Form key={hydrated ? "browser" : "server"} canPrefill={hydrated} />;
}

function Form({ canPrefill }: { canPrefill: boolean }) {
  const [inquiry, setInquiry] = useState<Inquiry | null>(() => (canPrefill ? readInquiry() : null));
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Актуалният списък за асинхронното смаляване, докато се избират или махат файлове.
  const filesRef = useRef<PickedFile[]>([]);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const queuedRef = useRef(0);
  // Спира втория клик веднага, преди React да е изключил бутона.
  const sendingRef = useRef(false);
  const openedAtRef = useRef(0);

  useEffect(() => {
    openedAtRef.current = Date.now();
  }, []);

  function updateFiles(next: PickedFile[]) {
    filesRef.current = next;
    setFiles(next);
  }

  function addFiles(incoming: FileList | null) {
    const list = Array.from(incoming ?? []);
    // Докато се изпраща, формата е заключена – също и за пуснати с мишката файлове.
    if (!list.length || sendingRef.current) return;
    setFileErrors([]);
    setPreparing(true);
    queuedRef.current += 1;
    queueRef.current = queueRef.current.then(async () => {
      try {
        const { accepted, originals, errors } = await prepareFiles(
          list,
          filesRef.current.map((f) => f.file),
          shrinkImage,
          (file) => filesRef.current.some((f) => f.source.name === file.name && f.source.size === file.size),
        );
        updateFiles([...filesRef.current, ...accepted.map((file, i) => ({ file, source: originals[i] }))]);
        if (errors.length) setFileErrors((prev) => [...new Set([...prev, ...errors])]);
      } finally {
        queuedRef.current -= 1;
        if (queuedRef.current === 0) setPreparing(false);
      }
    });
  }

  function removeFile(index: number) {
    updateFiles(filesRef.current.filter((_, i) => i !== index));
    setFileErrors([]);
  }

  function clearFieldError(e: React.FormEvent<HTMLFormElement>) {
    const { name } = e.target as HTMLInputElement;
    // „Поне едно от двете“ стои при телефона, но се оправя и с имейл.
    const cleared = name === "email" ? ["email", "phone"] : [name];
    setFieldErrors((prev) =>
      cleared.some((key) => key in prev)
        ? Object.fromEntries(Object.entries(prev).filter(([key]) => !cleared.includes(key)))
        : prev,
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendingRef.current || preparing) return;

    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const fields = readContactFields(fd);
    const errors = validateContact(fields);
    setFieldErrors(errors);
    const firstInvalid = FIELD_ORDER.find((key) => errors[key]);
    if (firstInvalid) {
      setStatus("idle");
      formEl.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    sendingRef.current = true;
    setStatus("sending");
    setErrorText(null);

    try {
      // Файловете идват от state, а не от input-а (потребителят може да е махнал някои).
      fd.delete("files");
      for (const { file } of filesRef.current) fd.append("files", file);

      fd.set(ELAPSED_FIELD, String(await waitMinFillTime(openedAtRef.current)));

      const res = await fetch("/api/kontakti", { method: "POST", body: fd, signal: AbortSignal.timeout(SEND_TIMEOUT_MS) });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorText(serverErrorText(res.status, data?.error));
        return;
      }

      setStatus("sent");
      window.dispatchEvent(
        new CustomEvent<ContactFormSubmitDetail>(CONTACT_FORM_SUBMIT_EVENT, {
          detail: { interest: fields.interest || null, source: inquiry ? "calculator" : "contact_form" },
        }),
      );
      clearInquiry();
      setInquiry(null);
      formEl.reset();
      updateFiles([]);
      setFileErrors([]);
    } catch {
      setStatus("error");
      setErrorText(
        "Няма връзка със сървъра и нямаме потвърждение, че запитването е изпратено. Написаното остава във формата. Проверете интернета и опитайте отново.",
      );
    } finally {
      sendingRef.current = false;
    }
  }

  const sending = status === "sending";

  if (status === "sent") {
    return (
      <SentNotice
        onNew={() => {
          openedAtRef.current = Date.now();
          setStatus("idle");
        }}
      />
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      onInput={clearFieldError}
      noValidate
      className="relative space-y-4 rounded-2xl border border-slate-200 bg-card p-6 shadow-sm"
    >
      <fieldset disabled={sending} className={`min-w-0 space-y-4 transition-opacity ${sending ? "opacity-60" : ""}`}>
        {inquiry ? (
          <div className="rounded-xl border border-accent/30 bg-accent/[0.07] px-4 py-3 text-base leading-relaxed text-slate-800">
            <p>
              Попълнихме съобщението с офертата Ви от калкулатора. Проверете го, допълнете името и телефона или имейла и натиснете
              „Изпрати“.
            </p>
            <button
              type="button"
              className="mt-1 min-h-11 font-semibold text-accent-dark underline underline-offset-4"
              onClick={() => {
                clearInquiry();
                setInquiry(null);
              }}
            >
              Изчисти и напиши друго
            </button>
          </div>
        ) : null}
        <div>
          <label htmlFor="name" className={LABEL_CLASS}>
            Име
          </label>
          <input
            key={inquiry ? "filled" : "empty"}
            id="name"
            name="name"
            defaultValue={inquiry?.name}
            required
            autoComplete="name"
            placeholder="Вашето име"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            className={FIELD_CLASS}
          />
          <FieldError id="name-error" text={fieldErrors.name} />
        </div>
        <div>
          <label htmlFor="phone" className={LABEL_CLASS}>
            Телефон
          </label>
          <input
            key={inquiry ? "filled" : "empty"}
            id="phone"
            name="phone"
            defaultValue={inquiry?.phone}
            type="tel"
            autoComplete="tel"
            placeholder="Вашият телефон"
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "phone-error phone-hint" : "phone-hint"}
            className={FIELD_CLASS}
          />
          <FieldError id="phone-error" text={fieldErrors.phone} />
          <p id="phone-hint" className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Попълнете поне едно: телефон или имейл.
          </p>
        </div>
        <div>
          <label htmlFor="email" className={LABEL_CLASS}>
            Имейл
          </label>
          <input
            key={inquiry ? "filled" : "empty"}
            id="email"
            name="email"
            defaultValue={inquiry?.email}
            type="email"
            autoComplete="email"
            placeholder="Вашият имейл"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className={FIELD_CLASS}
          />
          <FieldError id="email-error" text={fieldErrors.email} />
        </div>
        <div>
          <label htmlFor="interest" className={LABEL_CLASS}>
            Какво Ви интересува (по желание)
          </label>
          <div className="relative mt-1">
            {/* appearance-none маха сивия вид на Safari. Без избор текстът е блед като подсказките в другите полета. */}
            <select
              id="interest"
              name="interest"
              defaultValue=""
              aria-invalid={Boolean(fieldErrors.interest)}
              aria-describedby={fieldErrors.interest ? "interest-error" : undefined}
              className={`${FIELD_CLASS} mt-0! cursor-pointer appearance-none truncate bg-transparent pr-10 has-[option[value='']:checked]:text-slate-500`}
            >
              <option value="" className="text-slate-900">
                Изберете от списъка
              </option>
              {INTERESTS.map((interest) => (
                <option key={interest} value={interest} className="text-slate-900">
                  {interest}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
            </svg>
          </div>
          <FieldError id="interest-error" text={fieldErrors.interest} />
        </div>
        <div>
          <label htmlFor="message" className={LABEL_CLASS}>
            Съобщение
          </label>
          <textarea
            key={inquiry ? "filled" : "empty"}
            id="message"
            name="message"
            required
            rows={inquiry ? 14 : 5}
            defaultValue={inquiry?.message}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "message-error" : undefined}
            className={FIELD_CLASS}
          />
          <FieldError id="message-error" text={fieldErrors.message} />
        </div>

        {/* Прикачване на файлове */}
        <div>
          <label htmlFor="files" className={LABEL_CLASS}>
            Прикачете снимки или документи (по желание)
          </label>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={[
              "mt-1 flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed px-3 py-2 transition",
              isDragging ? "border-accent bg-accent/5" : "border-slate-300 bg-slate-50/60",
            ].join(" ")}
          >
            <PaperclipIcon className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="hidden text-base text-slate-600 sm:inline">
              Пуснете файлове тук или
            </span>
            <button
              type="button"
              className="btn btn-small btn-secondary ml-auto"
            >
              Изберете файлове
            </button>
            <input
              ref={inputRef}
              id="files"
              name="files"
              type="file"
              multiple
              accept={ACCEPT_ATTRIBUTE}
              className="sr-only"
              // Спира повторното задействане на onClick на контейнера.
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            JPG, PNG, WEBP или PDF · до {MAX_FILES} файла · общо до {formatFileSize(MAX_TOTAL_SIZE)}. Големите снимки се
            смаляват автоматично.
          </p>

          <p role="status" className="text-base text-slate-600 not-empty:mt-2">
            {preparing ? "Подготвяме файловете…" : null}
          </p>

          {fileErrors.length > 0 ? (
            <ul role="alert" className="mt-2 space-y-1">
              {fileErrors.map((err) => (
                <li key={err} className="text-base leading-relaxed text-red-600">
                  {err}
                </li>
              ))}
            </ul>
          ) : null}

          {files.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {files.map(({ file }, i) => (
                <li
                  key={`${file.name}-${file.size}-${i}`}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2.5"
                >
                  <span className="min-w-0 flex-1 truncate text-base text-slate-800">{file.name}</span>
                  <span className="shrink-0 text-xs text-slate-500">{formatFileSize(file.size)}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    aria-label={`Премахни ${file.name}`}
                    className="-my-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg leading-none text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Капан за ботове: извън екрана, без фокус и скрит за екранните четци. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={TRAP_FIELD}>Не попълвайте това поле</label>
          <input id={TRAP_FIELD} name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          // Преди страницата да е заредила докрай, браузърът би пратил данните в адреса.
          disabled={!canPrefill || sending || preparing}
          className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
        >
          {sending ? "Изпращане…" : "Изпрати"}
        </button>
      </fieldset>

      <p className="text-center text-xs leading-relaxed text-slate-500">
        Използваме данните Ви, за да отговорим на запитването. Вижте{" "}
        <Link href={LEGAL_ROUTES.privacy} className="text-accent-dark underline underline-offset-2">
          Политиката за поверителност
        </Link>
        .
      </p>

      {status === "error" ? (
        <div role="alert" className="text-center text-base leading-relaxed text-red-600">
          <p>{errorText}</p>
          <p className="mt-1">
            Телефон:{" "}
            <a className="whitespace-nowrap font-semibold text-accent-dark underline" href={PHONE_HREF}>
              {PHONE}
            </a>
            , имейл:{" "}
            <a className="text-accent-dark underline" href={`mailto:${CONTACTS.officeLozenets.email}`}>
              {CONTACTS.officeLozenets.email}
            </a>
          </p>
        </div>
      ) : null}
    </form>
  );
}
