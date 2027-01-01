"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CONSENT_ALL,
  CONSENT_NECESSARY_ONLY,
  CONSENT_REOPEN_EVENT,
  writeConsent,
  type ConsentCategories,
  type OptionalCategory,
} from "@/lib/cookieConsent";
import { useConsent } from "@/components/useConsent";
import { CONSENT_OPTIONS, LEGAL_LABELS, LEGAL_ROUTES } from "@/content/legal";

/** „Само необходими“ и „Приемам всички“ са еднакви нарочно: никой от двата избора не бива да изпъква. */
const MAIN_BUTTON = "btn btn-primary max-sm:px-3";
const SETTINGS_BUTTON =
  "btn btn-secondary col-span-2 [@media(max-height:30rem)_and_(min-width:30rem)]:col-span-1 lg:col-span-2";

export function CookieConsent() {
  const { consent, hasDecision, hydrated } = useConsent();
  // Отваряне от линка във футъра или от картата. Числото сменя key, за да започне банерът начисто.
  const [reopened, setReopened] = useState<{ count: number; preselect?: OptionalCategory } | null>(null);

  useEffect(() => {
    function onReopen(e: Event) {
      const preselect = (e as CustomEvent<OptionalCategory | undefined>).detail;
      setReopened((prev) => ({ count: (prev?.count ?? 0) + 1, preselect }));
    }
    window.addEventListener(CONSENT_REOPEN_EVENT, onReopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, onReopen);
  }, []);

  // Показваме при първо посещение (няма избор) или при изрично отваряне.
  // Нищо на сървъра — иначе би имало несъответствие при хидратация.
  if (!hydrated || (hasDecision && !reopened)) return null;

  const saved = consent ?? CONSENT_NECESSARY_ONLY;
  return (
    <Banner
      key={reopened?.count ?? 0}
      initial={reopened?.preselect ? { ...saved, [reopened.preselect]: true } : saved}
      startWithSettings={reopened !== null}
      onDecide={(categories) => {
        writeConsent(categories);
        setReopened(null);
      }}
    />
  );
}

function Banner({
  initial,
  startWithSettings,
  onDecide,
}: {
  initial: ConsentCategories;
  startWithSettings: boolean;
  onDecide: (categories: ConsentCategories) => void;
}) {
  const [showSettings, setShowSettings] = useState(startWithSettings);
  const [choice, setChoice] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);

  // На компютър бутоните за телефон и Viber се вдигат с височината на банера, а под 1024 px остават зад него (виж FloatingPhoneButton).
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--consent-height", `${element.offsetHeight}px`));
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--consent-height");
    };
  }, []);

  // Когато човек сам е отворил настройките, клавиатурата и екранният четец отиват при тях.
  useEffect(() => {
    if (startWithSettings) ref.current?.focus({ preventScroll: true });
  }, [startWithSettings]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      tabIndex={-1}
      // z-40: отвореното меню (z-50) стои над банера. Превърта се само текстът – трите бутона се виждат винаги.
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[calc(100dvh-10.5rem)] flex-col border-t [@media(max-height:30rem)]:max-h-[calc(100dvh-5rem)] border-slate-200 bg-white/95 shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.25)] outline-none backdrop-blur"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 [@media(max-height:30rem)]:gap-3 [@media(max-height:30rem)]:py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-5">
        <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain lg:max-h-full">
          <h2 id="cookie-consent-title" className="text-xl font-bold tracking-tight text-brand-900">
            {showSettings ? LEGAL_LABELS.settings : "Използваме бисквитки"}
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-slate-600">
            {showSettings
              ? "Изберете какво разрешавате. Можете да промените избора си по всяко време от линка най-долу на страницата."
              : "Необходимите пазят избора и офертата Ви. Само с Ваше съгласие използваме и услуги на Google: статистика за посещенията, измерване на рекламите ни и карта в „Контакти“."}{" "}
            <Link href={LEGAL_ROUTES.cookies} className="text-accent-dark underline hover:text-brand-800">
              {LEGAL_LABELS.cookies}
            </Link>
          </p>

          {showSettings ? (
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
              <Option title="Необходими" text="Без тях сайтът не може да запомни избора и офертата Ви." checked disabled />
              {CONSENT_OPTIONS.map(({ id, title, text }) => (
                <Option
                  key={id}
                  title={title}
                  text={text}
                  checked={choice[id]}
                  onChange={(checked) => setChoice((prev) => ({ ...prev, [id]: checked }))}
                />
              ))}
            </ul>
          ) : null}
        </div>

        <div className="grid shrink-0 grid-cols-2 gap-2.5 [@media(max-height:30rem)_and_(min-width:30rem)]:grid-cols-3 lg:w-90 lg:grid-cols-2">
          <button type="button" onClick={() => onDecide(CONSENT_NECESSARY_ONLY)} className={MAIN_BUTTON}>
            Само необходими
          </button>
          <button type="button" onClick={() => onDecide(CONSENT_ALL)} className={MAIN_BUTTON}>
            Приемам всички
          </button>
          {showSettings ? (
            <button type="button" onClick={() => onDecide(choice)} className={SETTINGS_BUTTON}>
              Запази моя избор
            </button>
          ) : (
            <button type="button" onClick={() => setShowSettings(true)} className={SETTINGS_BUTTON}>
              Настройки
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Option({
  title,
  text,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <li>
      <label className={`flex min-h-11 items-start gap-3 py-1.5 ${disabled ? "" : "cursor-pointer"}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-brand-800"
        />
        <span className="text-base leading-snug text-slate-600">
          <span className="font-semibold text-slate-900">{title}</span>
          {disabled ? " (винаги включени)" : null}
          <span className="block">{text}</span>
        </span>
      </label>
    </li>
  );
}
