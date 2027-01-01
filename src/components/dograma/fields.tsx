"use client";

import { useId, useState, type ReactNode } from "react";
import type { Issue } from "@/lib/dogramaForm";

export const INPUT_CLASS =
  "h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:bg-slate-100 disabled:text-slate-500";
const LABEL_CLASS = "mb-1.5 block text-sm font-semibold text-slate-800";
const HINT_CLASS = "mt-1.5 text-sm leading-snug text-slate-600";

/** Полета едно до друго; минават едно под друго, когато няма място – например при увеличен шрифт. */
export const FIELD_GRID = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3";

export const PRIMARY_BUTTON =
  "btn btn-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600";
export const SECONDARY_BUTTON =
  "btn btn-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark disabled:cursor-not-allowed disabled:opacity-60";
export const TEXT_BUTTON =
  "inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-accent-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent-dark";

/** standalone: грешка без свое поле. „Добави“ води до самия текст. */
export function IssueText({ id, issue, onFix, standalone }: { id?: string; issue: Issue; onFix?: (value: string) => void; standalone?: boolean }) {
  return (
    <p
      id={id}
      {...(standalone ? { "data-issue": issue.level, tabIndex: -1 } : {})}
      className={[
        "mt-2 rounded-lg px-3 py-2 text-sm leading-snug",
        issue.level === "error" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900",
      ].join(" ")}
    >
      {issue.text}
      {issue.fix && onFix ? (
        <button
          type="button"
          onClick={() => onFix(issue.fix as string)}
          className="mt-1.5 flex min-h-11 items-center rounded-lg border border-current bg-white px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          Поправи на {issue.fix} мм
        </button>
      ) : null}
    </p>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  unit = "мм",
  issue,
  hint,
  placeholder,
  disabled,
  allowMinus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  issue?: Issue;
  hint?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  allowMinus?: boolean;
}) {
  const id = useId();
  /** Докато се пише, не показваме грешка – „1“ по пътя към „1200“ не е грешка. */
  const [typing, setTyping] = useState(false);
  const shown = issue && !typing ? issue : undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={allowMinus ? "text" : "decimal"}
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          maxLength={12}
          disabled={disabled}
          data-issue={issue?.level}
          aria-invalid={shown?.level === "error" || undefined}
          aria-describedby={[shown && `${id}-issue`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
          onChange={(e) => {
            setTyping(true);
            onChange(e.target.value);
          }}
          onBlur={() => setTyping(false)}
          onKeyDown={(e) => e.key === "Enter" && setTyping(false)}
          className={`${INPUT_CLASS} pr-12 ${shown?.level === "error" ? "border-red-500" : "border-slate-300"}`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-base text-slate-500" aria-hidden>
          {unit}
        </span>
      </div>
      {shown ? <IssueText id={`${id}-issue`} issue={shown} onFix={onChange} /> : null}
      {hint ? (
        <p id={`${id}-hint`} className={HINT_CLASS}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete = "off",
  multiline,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  multiline?: boolean;
}) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    maxLength: multiline ? 500 : 120,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={2} className={`${INPUT_CLASS} h-auto border-slate-300 py-3`} />
      ) : (
        <input {...shared} type="text" autoComplete={autoComplete} className={`${INPUT_CLASS} border-slate-300`} />
      )}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  hint,
  issue,
  disabled,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  issue?: Issue;
  disabled?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          data-issue={issue?.level}
          aria-invalid={issue?.level === "error" || undefined}
          aria-describedby={[issue && `${id}-issue`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
          className={`${INPUT_CLASS} appearance-none truncate pr-10 ${disabled ? "" : "cursor-pointer"} ${issue?.level === "error" ? "border-red-500" : "border-slate-300"}`}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {issue ? <IssueText id={`${id}-issue`} issue={issue} /> : null}
      {hint ? (
        <p id={`${id}-hint`} className={HINT_CLASS}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const CARD =
  "relative flex cursor-pointer gap-3 rounded-xl border bg-white p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-dark";
const CARD_ON = "border-accent-dark bg-accent/[0.07] ring-1 ring-accent-dark";
const CARD_OFF = "border-slate-300 hover:border-slate-400";

export type ChoiceOption<T extends string> = {
  value: T;
  title: string;
  text?: ReactNode;
  /** Разлика в цената спрямо сегашния избор. */
  price?: string;
  picture?: ReactNode;
};

/** Група от големи бутони, от които се избира един. Вътре са истински radio полета. */
export function Choice<T extends string>({
  legend,
  value,
  options,
  onChange,
  columns = "grid-cols-1 sm:grid-cols-2",
  hint,
}: {
  legend: string;
  value: T | null;
  options: ChoiceOption<T>[];
  onChange: (value: T) => void;
  columns?: string;
  hint?: ReactNode;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={LABEL_CLASS}>{legend}</legend>
      <div className={`grid gap-2.5 ${columns}`}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={`${CARD} ${checked ? CARD_ON : CARD_OFF} ${o.picture ? "flex-col items-center text-center" : "items-start"}`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.picture ?? (
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${checked ? "border-accent-dark" : "border-slate-400"}`}
                  aria-hidden
                >
                  {checked ? <span className="h-2.5 w-2.5 rounded-full bg-accent-dark" /> : null}
                </span>
              )}
              <span className="min-w-0 max-w-full flex-1 wrap-break-word">
                <span className={`block font-semibold leading-snug text-slate-900 ${o.picture ? "text-sm" : "text-[16px]"}`}>
                  {o.title}
                </span>
                {o.text ? <span className="mt-0.5 block text-base leading-snug text-slate-600">{o.text}</span> : null}
                {o.price ? <span className="mt-1 block text-base font-semibold tabular-nums text-accent-dark">{o.price}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
      {hint ? <p className={HINT_CLASS}>{hint}</p> : null}
    </fieldset>
  );
}

/** Отметка с голямо поле за натискане. */
export function Check({
  checked,
  onChange,
  title,
  text,
  price,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  text?: ReactNode;
  price?: string;
  /** Показва се под отметката, когато е включена. */
  children?: ReactNode;
}) {
  return (
    <div className={`rounded-xl border ${checked ? CARD_ON : `bg-white ${CARD_OFF}`}`}>
      <label className="relative flex cursor-pointer flex-wrap items-start gap-3 rounded-xl p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-dark">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 ${checked ? "border-accent-dark bg-accent-dark" : "border-slate-400 bg-white"}`}
          aria-hidden
        >
          {checked ? (
            <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
              <path d="M2 6.5l3 2.5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </span>
        <span className="min-w-32 flex-1 wrap-break-word">
          <span className="block text-base font-semibold leading-snug text-slate-900">{title}</span>
          {text ? <span className="mt-0.5 block text-base leading-snug text-slate-600">{text}</span> : null}
        </span>
        {price ? <span className="shrink-0 text-base font-semibold tabular-nums text-accent-dark">{price}</span> : null}
      </label>
      {checked && children ? <div className="space-y-4 border-t border-accent-dark/20 bg-white/70 p-3.5">{children}</div> : null}
    </div>
  );
}

export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
      <h2 id={id} className="flex items-center gap-3 text-xl font-bold text-slate-900">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-dark text-base font-bold text-white"
          aria-hidden
        >
          {n}
        </span>
        {title}
      </h2>
      <div className="mt-5 space-y-6">{children}</div>
    </section>
  );
}
