"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { DOGRAMA_PRICES } from "@/content/dogramaPrices";
import { ADVANCE_HINT, DOGRAMA_DISCLAIMER } from "@/content/dogramaTexts";
import { INQUIRY_PATH, PRICES_VALID_FROM, PVC_CALCULATOR_PATH } from "@/content/site";
import { NoScriptContacts } from "@/components/NoScriptContacts";
import { useIsHydrated } from "@/components/useConsent";
import { useHideContactButtons } from "@/components/useHideContactButtons";
import {
  emptyExtras,
  emptyWindow,
  extrasIssues,
  hasErrors,
  num,
  windowIssues,
  withGlass,
  withValidNetCounts,
  type ExtrasForm,
  type WindowForm,
} from "@/lib/dogramaForm";
import {
  breakdownParts,
  buildOfferDoc,
  emptyOffer,
  euro,
  newItemId,
  newOfferNumber,
  offerToText,
  priceExtras,
  priceWindow,
  type Offer,
  type OfferItem,
} from "@/lib/dogramaOffer";
import {
  clearInquiry,
  emptyState,
  loadState,
  OFFER_STORAGE_KEY,
  readSaved,
  saveInquiry,
  saveState,
  type CalculatorState,
} from "@/lib/dogramaStorage";
import { ExtrasFields } from "./ExtrasFields";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "./fields";
import { OfferPanel, type BulkChange } from "./OfferPanel";
import { OfferPrint } from "./OfferPrint";
import { WindowDrawing } from "./WindowDrawing";
import { WindowFields } from "./WindowFields";

/** Запазената оферта е само в браузъра, затова се чете едва след зареждането на страницата. */
export function DogramaKalkulator() {
  const hydrated = useIsHydrated();
  return <Calculator key={hydrated ? "browser" : "server"} saved={hydrated} />;
}

/** Следващото изделие обикновено е със същия профил, цвят, стъкло и монтаж – остават само размерите. */
function nextWindow(form: WindowForm): WindowForm {
  return {
    ...emptyWindow(),
    product: form.product,
    color: form.color,
    threshold: form.threshold,
    cylinder: form.cylinder,
    doorTrim: form.doorTrim,
    frameProfile: form.frameProfile,
    panes: form.panes,
    glass: form.glass,
    twoGlasses: form.twoGlasses,
    glassPercent: form.glassPercent,
    glass2: form.glass2,
    argon: form.argon,
    pvcSpacer: form.pvcSpacer,
    install: form.install,
    demolition: form.demolition,
    disposal: form.disposal,
  };
}

const sameState = (a: CalculatorState, b: CalculatorState) =>
  a.window === b.window && a.extras === b.extras && a.offer === b.offer && a.editingId === b.editingId;

function Calculator({ saved }: { saved: boolean }) {
  const router = useRouter();
  const [initial] = useState<CalculatorState>(() => (saved ? loadState() : emptyState()));
  const [today] = useState(() => new Date());
  const [tab, setTab] = useState<OfferItem["kind"]>("window");
  const [windowForm, setWindowForm] = useState(initial.window);
  const [extrasForm, setExtrasForm] = useState(initial.extras);
  const [offer, setOffer] = useState<Offer>(initial.offer);
  const [editing, setEditing] = useState<string | null>(initial.editingId);
  /** Започнатото изделие отпреди „Редактирай“ – връща се, когато редакцията свърши. */
  const [draft, setDraft] = useState<Pick<CalculatorState, "window" | "extras"> | null>(null);
  /** Предишната оферта – за „Върни“ след изтриване. „Изчисти всичко“ пази и бележките на започнатото изделие. */
  const [undo, setUndo] = useState<{ offer: Offer; notes?: { window: string; extras: string } } | null>(null);
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [offerMessage, setOfferMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [canSave, setCanSave] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const offerRef = useRef<HTMLDivElement>(null);

  useHideContactButtons(rootRef);

  /** Позицията, която се редактира; null и когато е изтрита междувременно, например в друг раздел. */
  const editingAt = offer.items.findIndex((i) => i.id === editing);
  const editingId = editingAt >= 0 ? editing : null;

  const state = useMemo<CalculatorState>(
    () => ({ window: windowForm, extras: extrasForm, offer, editingId }),
    [windowForm, extrasForm, offer, editingId],
  );
  const latest = useRef(state);
  /** Последното, което е записано или прочетено. Нищо не се записва, преди клиентът да е въвел нещо. */
  const stored = useRef({ state: initial, at: 0 });

  useEffect(() => {
    latest.current = state;
    if (sameState(state, stored.current.state)) return;
    const timer = setTimeout(() => {
      stored.current = { state, at: Date.now() };
      setCanSave(saveState(state));
    }, 300);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    /** Ако страницата се напусне веднага след промяна, да не се загуби последното въведено. */
    function flush() {
      if (sameState(latest.current, stored.current.state)) return;
      stored.current = { state: latest.current, at: Date.now() };
      saveState(latest.current);
    }
    /** Два отворени раздела показват една и съща оферта, вместо вторият да изтрие добавеното в първия. */
    function adopt() {
      const other = readSaved();
      if (!other || other.savedAt <= stored.current.at || latest.current.offer !== stored.current.state.offer) return;
      stored.current = { state: { ...stored.current.state, offer: other.state.offer }, at: other.savedAt };
      setOffer(other.state.offer);
      setUndo(null);
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === OFFER_STORAGE_KEY) adopt();
    };
    // Телефонът спира скритите раздели и те пропускат събитието „storage“.
    const onVisible = () => (document.visibilityState === "visible" ? adopt() : flush());
    stored.current.at ||= Date.now();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      flush();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  useEffect(() => {
    // След промяна подготвеното запитване вече е със стара цена: „Контакти“ не бива да го показва.
    if (offer !== initial.offer) clearInquiry();
  }, [offer, initial]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(timer);
  }, [notice]);

  const isWindow = tab === "window";
  const issues = useMemo(
    () => (isWindow ? windowIssues(DOGRAMA_PRICES, windowForm) : extrasIssues(DOGRAMA_PRICES, extrasForm)),
    [isWindow, windowForm, extrasForm],
  );
  const invalid = hasErrors(issues);
  const windowPrice = isWindow && !invalid ? priceWindow(windowForm) : null;
  const price = isWindow ? windowPrice : invalid ? null : priceExtras(extrasForm);
  const doc = useMemo(() => buildOfferDoc(offer, today), [offer, today]);

  const emptyText = invalid
    ? "Проверете отбелязаните полета."
    : isWindow
      ? windowForm.withoutFrame
        ? "Въведете размерите на крилото."
        : "Въведете ширина и височина."
      : "Изберете добавка и въведете размерите.";

  function scrollTo(el: HTMLElement | null) {
    el?.scrollIntoView({ block: "start" });
  }

  function changeWindow(form: WindowForm) {
    setWindowForm(withValidNetCounts(form));
    if (notice?.error) setNotice(null);
  }
  function changeExtras(form: ExtrasForm) {
    setExtrasForm(form);
    if (notice?.error) setNotice(null);
  }

  function showOffer() {
    setNotice(null);
    scrollTo(offerRef.current);
  }

  function submit() {
    if (!price) {
      setNotice({ text: emptyText, error: true });
      const field =
        formRef.current?.querySelector<HTMLElement>('[data-issue="error"]') ??
        Array.from(formRef.current?.querySelectorAll<HTMLInputElement>('input[inputmode="decimal"]') ?? []).find(
          (input) => !input.value && !input.disabled && input.offsetParent !== null,
        );
      // Полето може да е в затворените „Още настройки“.
      const closed = field?.closest("details");
      if (closed) closed.open = true;
      field?.focus();
      field?.scrollIntoView({ block: "center" });
      return;
    }
    const id = editingId ?? newItemId();
    const item: OfferItem = isWindow ? { id, kind: "window", form: windowForm } : { id, kind: "extras", form: extrasForm };
    setOffer((o) => ({
      ...o,
      number: o.number || newOfferNumber(new Date()),
      items: editingId ? o.items.map((old) => (old.id === editingId ? item : old)) : [...o.items, item],
    }));
    setNotice({ text: editingId ? "Промяната е запазена в офертата." : "Добавено в офертата.", toOffer: true });
    setUndo(null);
    setOfferMessage("");
    if (editingId) finishEdit();
    else if (isWindow) setWindowForm(nextWindow(windowForm));
    else setExtrasForm({ ...emptyExtras(), color: extrasForm.color, install: extrasForm.install, ourFrames: extrasForm.ourFrames });
  }

  /** Връща формата, каквато беше преди „Редактирай“. */
  function finishEdit() {
    setEditing(null);
    setDraft(null);
    setWindowForm(draft?.window ?? (isWindow ? nextWindow(windowForm) : windowForm));
    setExtrasForm(draft?.extras ?? (isWindow ? extrasForm : emptyExtras()));
  }

  function openTab(key: OfferItem["kind"]) {
    if (key === tab) return;
    if (editingId) finishEdit();
    setTab(key);
    setNotice(null);
  }

  /** Линк към калкулатора от менюто или футъра, докато той вече е отворен: страницата не се зарежда наново. */
  const onCalculatorLink = useEffectEvent((e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target instanceof Element ? e.target.closest("a") : null;
    if (link?.getAttribute("href") === PVC_CALCULATOR_PATH) openTab("window");
  });
  useEffect(() => {
    const onClick = (e: MouseEvent) => onCalculatorLink(e);
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  function edit(id: string) {
    const item = offer.items.find((i) => i.id === id);
    if (!item) return;
    if (!editingId) setDraft({ window: windowForm, extras: extrasForm });
    setEditing(id);
    setTab(item.kind);
    if (item.kind === "window") setWindowForm(item.form);
    else setExtrasForm(item.form);
    setNotice(null);
    scrollTo(topRef.current);
  }

  function cancelEdit() {
    finishEdit();
    setNotice(null);
  }

  function copyItem(id: string) {
    setOffer((o) => {
      const at = o.items.findIndex((i) => i.id === id);
      const items = [...o.items];
      items.splice(at + 1, 0, { ...structuredClone(items[at]), id: newItemId() });
      return { ...o, items };
    });
    setUndo(null);
    setOfferMessage("Изделието е копирано.");
  }

  function move(id: string, by: -1 | 1) {
    setOffer((o) => {
      const at = o.items.findIndex((i) => i.id === id);
      const items = [...o.items];
      const [item] = items.splice(at, 1);
      items.splice(at + by, 0, item);
      return { ...o, items };
    });
    setUndo(null);
  }

  function remove(id: string) {
    setUndo({ offer });
    setOffer({ ...offer, items: offer.items.filter((i) => i.id !== id) });
    if (editingId === id) finishEdit();
    setOfferMessage("");
  }

  function clearAll() {
    setUndo({ offer, notes: { window: (draft?.window ?? windowForm).notes, extras: (draft?.extras ?? extrasForm).notes } });
    setOffer(emptyOffer());
    if (editingId) finishEdit();
    setNotes("", "");
    setOfferMessage("");
  }

  function setNotes(forWindow: string, forExtras: string) {
    setWindowForm((form) => ({ ...form, notes: forWindow }));
    setExtrasForm((form) => ({ ...form, notes: forExtras }));
  }

  function undoChange() {
    if (!undo) return;
    // Име, адрес и транспорт, въведени след изтриването, остават; само „Изчисти всичко“ връща и тях.
    setOffer(offer.items.length || offer.number ? { ...offer, number: undo.offer.number, items: undo.offer.items } : undo.offer);
    if (undo.notes && !windowForm.notes && !extrasForm.notes) setNotes(undo.notes.window, undo.notes.extras);
    setUndo(null);
    setOfferMessage("");
  }

  function bulk(change: BulkChange) {
    setUndo({ offer });
    setOffer({
      ...offer,
      items: offer.items.map((item): OfferItem => {
        const shared = {
          ...(change.color ? { color: change.color } : {}),
          ...(change.install ? { install: change.install === "yes" } : {}),
        };
        return item.kind === "window"
          ? { ...item, form: withGlass({ ...item.form, ...shared }, change.glass ? { glass: change.glass } : {}) }
          : { ...item, form: { ...item.form, ...shared } };
      }),
    });
    setOfferMessage("Промяната е приложена за всички.");
  }

  async function pdf() {
    setBusy(true);
    setOfferMessage("");
    try {
      const { downloadOfferPdf } = await import("@/lib/dogramaOfferPdf");
      await downloadOfferPdf(doc);
      setOfferMessage("PDF файлът е изтеглен.");
    } catch (error) {
      console.error("[kalkulator] PDF файлът не беше направен:", error);
      setOfferMessage("Файлът не можа да се направи. Опитайте с „Печат“ и изберете „Запази като PDF“.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(offerToText(doc, { withClient: true }));
      setOfferMessage("Офертата е копирана. Поставете я във Viber или в имейл.");
    } catch {
      setOfferMessage("Браузърът не позволи копиране. Използвайте „Изтегли PDF“.");
    }
  }

  function inquiry() {
    const { name, contact, address } = offer.client;
    const isEmail = contact.includes("@");
    const message = [
      "Здравейте! Изпращам офертата, която направих в калкулатора на сайта.",
      ...(address.trim() ? [`Адрес на обекта: ${address.trim()}`] : []),
      "",
      offerToText(doc, { withClient: false }),
    ].join("\n");
    const ok = saveInquiry({
      name: name.trim(),
      email: isEmail ? contact.trim() : "",
      phone: isEmail ? "" : contact.trim(),
      message,
    });
    if (ok) router.push(INQUIRY_PATH);
    else setOfferMessage("Браузърът не позволи прехвърляне. Използвайте „Копирай“ и поставете офертата в „Контакти“.");
  }

  const submitLabel = editingId ? "Запази промяната" : "Добави в офертата";
  const parts = windowPrice?.breakdown ? breakdownParts(windowPrice.breakdown) : [];

  return (
    <>
      <div ref={rootRef} data-calculator className="border-t border-slate-200/80 bg-[#f8f9fa] pb-12 pt-8 sm:pt-12 lg:pb-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <NoScriptContacts what="Калкулаторът" />
          <div ref={topRef} id="kalkulator" className="scroll-mt-24">
            <div role="tablist" aria-label="Какво смятате" className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/80 p-1 sm:inline-grid sm:min-w-[26rem]">
              {(
                [
                  ["window", "Дограма"],
                  ["extras", "Само добавки"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  id={`dk-tab-${key}`}
                  aria-selected={tab === key}
                  aria-controls="dk-panel"
                  tabIndex={tab === key ? 0 : -1}
                  onClick={() => openTab(key)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                    const other = key === "window" ? "extras" : "window";
                    openTab(other);
                    document.getElementById(`dk-tab-${other}`)?.focus();
                  }}
                  className={[
                    "min-h-12 rounded-xl px-2 text-base sm:px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark",
                    tab === key ? "bg-white text-brand-900 shadow-sm" : "text-slate-700 hover:text-slate-900",
                  ].join(" ")}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-base text-slate-600">
              {isWindow
                ? "Прозорци и врати, заедно с комарници, щори, первази и монтаж."
                : "Комарници, первази, козирки, щори и стъкла за дограма, която вече имате."}
            </p>
            {editingId ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-base font-semibold text-amber-900">
                Редактирате изделие {editingAt + 1} от офертата.
              </p>
            ) : null}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
            <div ref={formRef} id="dk-panel" role="tabpanel" aria-labelledby={`dk-tab-${tab}`}>
              {isWindow ? (
                <WindowFields form={windowForm} issues={issues} onChange={changeWindow} />
              ) : (
                <ExtrasFields form={extrasForm} issues={issues} onChange={changeExtras} />
              )}
            </div>

            <aside aria-label="Цена" className="lg:sticky lg:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
                {isWindow ? <WindowDrawing form={windowForm} className="mx-auto mb-3 hidden w-full max-w-[20rem] lg:block" /> : null}
                <div aria-live="polite">
                  {price ? (
                    <>
                      <p className="text-base font-semibold text-slate-700">Цена при 100% аванс</p>
                      <p className="text-4xl font-bold tabular-nums tracking-tight text-accent-dark">{euro(price.price100)}</p>
                      <p className="mt-1 text-base text-slate-700">
                        При 50% аванс: <strong className="font-semibold tabular-nums text-slate-900">{euro(price.price50)}</strong>
                      </p>
                      {issues.bigWing ? (
                        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-base leading-snug text-amber-900">{issues.bigWing.text}</p>
                      ) : null}
                      {isWindow && num(windowForm.count) > 1 && !windowForm.withoutFrame ? (
                        <p className="mt-1 text-base text-slate-600">Общо за {Math.floor(num(windowForm.count))} еднакви изделия.</p>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-base font-semibold text-slate-700">{emptyText}</p>
                  )}
                </div>
                {parts.length > 1 ? (
                  <details className="mt-3 border-t border-slate-100 pt-1">
                    <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-accent-dark focus-visible:outline-2 focus-visible:outline-accent-dark">
                      Какво влиза в цената
                    </summary>
                    <dl className="space-y-1 pb-1 text-base text-slate-700">
                      {parts.map((p) => (
                        <div key={p.label} className="flex justify-between gap-3">
                          <dt>{p.label}</dt>
                          <dd className="tabular-nums">{euro(p.price)}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="text-xs leading-snug text-slate-600">
                      При 100% аванс. Всяко перо е закръглено до евро, затова сборът може да се различава с 1–2 €.
                    </p>
                  </details>
                ) : null}
                <div className="mt-4 hidden gap-2.5 lg:grid">
                  <button type="button" onClick={submit} className={PRIMARY_BUTTON}>
                    {submitLabel}
                  </button>
                  {editingId ? (
                    <button type="button" onClick={cancelEdit} className={SECONDARY_BUTTON}>
                      Откажи
                    </button>
                  ) : null}
                  <Notice notice={notice} onClose={() => setNotice(null)} onOffer={showOffer} />
                </div>
                {editingId ? (
                  <button type="button" onClick={cancelEdit} className={`${SECONDARY_BUTTON} mt-4 w-full lg:hidden`}>
                    Откажи промяната
                  </button>
                ) : null}
                <p className="mt-3 text-base leading-snug text-slate-600">{ADVANCE_HINT}</p>
                <p className="mt-2 text-base leading-snug text-slate-600">
                  {DOGRAMA_DISCLAIMER} Валидни от {PRICES_VALID_FROM}
                </p>
              </div>
            </aside>
          </div>

          <div ref={offerRef} id="oferta" className="mt-10 scroll-mt-24">
            {undo ? (
              <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-800 px-4 py-3 text-white">
                <p className="text-base font-semibold">Офертата е променена.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-lg bg-white px-4 text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    onClick={undoChange}
                  >
                    Върни както беше
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-white"
                    onClick={() => setUndo(null)}
                  >
                    Скрий
                  </button>
                </div>
              </div>
            ) : null}
            <OfferPanel
              offer={offer}
              doc={doc}
              editingId={editingId}
              busy={busy}
              message={offerMessage}
              canSave={canSave}
              onEdit={edit}
              onCopyItem={copyItem}
              onMove={move}
              onRemove={remove}
              onClear={clearAll}
              onBulk={bulk}
              onClient={(patch) => setOffer((o) => ({ ...o, client: { ...o.client, ...patch } }))}
              onTransport={(patch) => setOffer((o) => ({ ...o, transport: { ...o.transport, ...patch } }))}
              onPdf={pdf}
              onPrint={() => window.print()}
              onCopyText={copyText}
              onInquiry={inquiry}
            />
          </div>
        </div>
      </div>

      {/* На телефон цената е винаги видима долу; там се показват и съобщенията. */}
      <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-300 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] lg:hidden">
        <div className="mx-auto max-w-6xl">
          <Notice notice={notice} onClose={() => setNotice(null)} onOffer={showOffer} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-32 flex-1">
              {price ? (
                <>
                  <p className="text-2xl font-bold leading-none tabular-nums text-accent-dark">{euro(price.price100)}</p>
                  <p className="mt-1 text-xs leading-tight text-slate-700">
                    при 100% аванс
                    <br />
                    <span className="tabular-nums">{euro(price.price50)}</span> при 50%
                  </p>
                </>
              ) : (
                <p className="text-base font-semibold leading-tight text-slate-700">{emptyText}</p>
              )}
            </div>
            <button type="button" onClick={submit} className={`${PRIMARY_BUTTON} shrink-0 px-4`}>
              {editingId ? "Запази" : "Добави"}
            </button>
          </div>
        </div>
      </div>
      {doc.items.length > 0 ? <OfferPrint doc={doc} /> : null}
    </>
  );
}

type NoticeData = { text: string; error?: boolean; toOffer?: boolean };

/** Съобщение след „Добави“. Изчезва само след няколко секунди. */
function Notice({ notice, onClose, onOffer }: { notice: NoticeData | null; onClose: () => void; onOffer: () => void }) {
  if (!notice) return null;
  return (
    <div
      role="status"
      className={`mb-3 flex items-center lg:mb-0 justify-between gap-3 rounded-xl px-4 py-2 text-[16px] font-semibold text-white shadow-lg ${notice.error ? "bg-red-800" : "bg-slate-800"}`}
    >
      <span>{notice.text}</span>
      <span className="flex shrink-0 gap-1">
        {notice.toOffer ? (
          <button
            type="button"
            className="min-h-11 rounded-lg px-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
            onClick={onOffer}
          >
            Към офертата
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Скрий съобщението"
          className="min-h-11 min-w-9 rounded-lg focus-visible:outline-2 focus-visible:outline-white"
          onClick={onClose}
        >
          ×
        </button>
      </span>
    </div>
  );
}
