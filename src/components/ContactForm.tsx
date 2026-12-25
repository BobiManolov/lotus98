"use client";

import { useRef, useState } from "react";
import { useIsHydrated } from "@/components/useConsent";
import { CONTACTS } from "@/content/site";
import {
  ACCEPT_ATTRIBUTE,
  MAX_FILES,
  MAX_FILE_SIZE,
  formatFileSize,
  validateFiles,
} from "@/lib/contactUpload";
import { clearInquiry, readInquiry, type Inquiry } from "@/lib/dogramaStorage";

const FIELD_CLASS =
  "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-slate-900 outline-none ring-accent/30 transition focus:border-accent focus:ring-2";

const LABEL_CLASS = "block text-sm font-medium text-slate-700";

type Status = "idle" | "sending" | "sent" | "error";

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

/** Ако клиентът идва от калкулатора, формата се попълва с офертата му. */
export function ContactForm() {
  const hydrated = useIsHydrated();
  return <Form key={hydrated ? "browser" : "server"} canPrefill={hydrated} />;
}

function Form({ canPrefill }: { canPrefill: boolean }) {
  const [inquiry, setInquiry] = useState<Inquiry | null>(() => (canPrefill ? readInquiry() : null));
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(incoming: FileList | File[] | null) {
    if (!incoming) return;
    const { accepted, errors } = validateFiles(Array.from(incoming), files);
    if (accepted.length) setFiles((prev) => [...prev, ...accepted]);
    setFileErrors(errors);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setFileErrors([]);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    // Файловете идват от state, а не от input-а (потребителят може да е махнал някои).
    fd.delete("files");
    for (const file of files) fd.append("files", file);

    setStatus("sending");
    setErrorText(null);

    try {
      const res = await fetch("/api/kontakti", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setStatus("sent");
        clearInquiry();
        setInquiry(null);
        formEl.reset();
        setFiles([]);
        setFileErrors([]);
        return;
      }

      setStatus("error");
      setErrorText(
        data?.error === "not_configured"
          ? "Изпращането от сайта все още не е активирано. Моля, пишете ни директно на имейл."
          : data?.error || "Възникна грешка. Моля, опитайте отново.",
      );
    } catch {
      setStatus("error");
      setErrorText("Няма връзка със сървъра. Моля, опитайте отново или ни пишете директно.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-card p-6 shadow-sm"
    >
      {inquiry ? (
        <div className="rounded-xl border border-accent/30 bg-accent/[0.07] px-4 py-3 text-sm leading-relaxed text-slate-800">
          <p>
            Попълнихме съобщението с офертата ви от калкулатора. Проверете го, допълнете името и имейла и натиснете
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
          className={FIELD_CLASS}
        />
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
          required
          autoComplete="email"
          placeholder="Вашият имейл"
          className={FIELD_CLASS}
        />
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
          className={FIELD_CLASS}
        />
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
          className={FIELD_CLASS}
        />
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
          <span className="hidden text-sm text-slate-600 sm:inline">
            Пуснете файлове тук или
          </span>
          <button
            type="button"
            className="ml-auto inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-brand-800 hover:text-brand-800"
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
          JPG, PNG, WEBP или PDF · до {MAX_FILES} файла · максимум{" "}
          {formatFileSize(MAX_FILE_SIZE)} на файл
        </p>

        {fileErrors.length > 0 ? (
          <ul className="mt-2 space-y-1">
            {fileErrors.map((err) => (
              <li key={err} className="text-sm leading-relaxed text-red-600">
                {err}
              </li>
            ))}
          </ul>
        ) : null}

        {files.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {files.map((file, i) => (
              <li
                key={`${file.name}-${file.size}-${i}`}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2.5"
              >
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{file.name}</span>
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

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-xl bg-brand-800 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "sending" ? "Изпращане…" : "Изпрати"}
      </button>

      {status === "sent" ? (
        <p className="text-center text-sm text-muted">
          Благодарим! Получихме вашето запитване и ще се свържем с вас възможно най-скоро.
        </p>
      ) : null}

      {status === "error" ? (
        <p className="text-center text-sm text-red-600">
          {errorText}{" "}
          <a className="text-accent-dark underline" href={`mailto:${CONTACTS.officeLozenets.email}`}>
            {CONTACTS.officeLozenets.email}
          </a>
        </p>
      ) : null}
    </form>
  );
}
