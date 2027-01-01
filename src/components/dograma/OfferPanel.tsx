"use client";

import Link from "next/link";
import { useState } from "react";
import type { DogramaColor } from "@/content/dogramaPrices";
import { COLOR_LABELS } from "@/content/dogramaTexts";
import { LEGAL_ROUTES } from "@/content/legal";
import { BIG_WING_NOTE } from "@/content/dogramaLimits";
import { TRANSPORT } from "@/content/site";
import type { GlassId, TransportPlace } from "@/lib/dogramaCalc";
import {
  effectiveTransport,
  euro,
  FAR,
  FAR_NOTE,
  hasDetails,
  isTooFar,
  MAX_TRIPS,
  minTrips,
  needsKilometers,
  ROUNDING_NOTE,
  TRANSPORT_FINAL,
  transportPlaces,
  tripsPurpose,
  tripsText,
  type ClientForm,
  type Offer,
  type OfferDoc,
  type TransportForm,
} from "@/lib/dogramaOffer";
import { NumberField, SECONDARY_BUTTON, SelectField, TextField } from "./fields";
import { GlassSelect } from "./GlassFields";

const PLACE_LABELS: Record<TransportPlace, string> = {
  free: "София – безплатно",
  none: "Без вземане на размери и без доставка",
  sizes: `София – само размери (около ${TRANSPORT_FINAL.measure} на курс)`,
  measure: `София – размери и доставка (около ${TRANSPORT_FINAL.measure} на курс)`,
  delivery: `София – само доставка (около ${TRANSPORT_FINAL.delivery} на курс)`,
  outside: "Извън София",
};

export type BulkChange = { color: DogramaColor | ""; glass: GlassId | ""; install: "" | "yes" | "no" };

const ITEM_BUTTON =
  "btn btn-small btn-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark disabled:opacity-40";
/** Бутони върху тъмното поле с общата сума. */
const DARK_BUTTON =
  "btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70";

export function OfferPanel({
  offer,
  doc,
  editingId,
  busy,
  message,
  canSave,
  onEdit,
  onCopyItem,
  onMove,
  onRemove,
  onClear,
  onBulk,
  onClient,
  onTransport,
  onPdf,
  onPrint,
  onCopyText,
  onInquiry,
}: {
  offer: Offer;
  doc: OfferDoc;
  editingId: string | null;
  busy: boolean;
  message: string;
  canSave: boolean;
  onEdit: (id: string) => void;
  onCopyItem: (id: string) => void;
  onMove: (id: string, by: -1 | 1) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onBulk: (change: BulkChange) => void;
  onClient: (patch: Partial<ClientForm>) => void;
  onTransport: (patch: Partial<TransportForm>) => void;
  onPdf: () => void;
  onPrint: () => void;
  onCopyText: () => void;
  onInquiry: () => void;
}) {
  const empty = doc.items.length === 0;
  const emptyBox = (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">Вашата оферта</h2>
      <p className="mx-auto mt-2 max-w-lg text-base text-slate-600">
        {/* На телефон бутонът в лентата долу е по-къс. */}
        Още няма изделия. Въведете размерите и натиснете <span className="lg:hidden">„Добави“</span>
        <span className="max-lg:hidden">„Добави в офертата“</span>. Можете да съберете всички прозорци и врати в една оферта.
      </p>
      {hasDetails(offer) ? (
        <>
          <p className="mx-auto mt-3 max-w-lg text-base text-slate-600">
            Данните{offer.number ? ` и номер ${offer.number}` : ""} по-долу са останали от предишната оферта. Ако започвате нова, изчистете ги.
          </p>
          <div className="mt-4 flex justify-center">
            <ClearButton onClear={onClear} />
          </div>
        </>
      ) : null}
    </div>
  );
  if (empty && !hasDetails(offer)) return emptyBox;

  const transport = effectiveTransport(offer);
  const fewest = minTrips(transport.place, offer.items);
  const trips = Array.from({ length: MAX_TRIPS - fewest + 1 }, (_, i) => i + fewest);
  const tooFar = isTooFar(transport);
  /** Извън София до броя пише и за какво са курсовете. */
  const tripsLabel = (n: number) => {
    const purpose = transport.place === "outside" ? tripsPurpose(n, offer.items).replace("вземане на размери", "размери") : "";
    return purpose ? `${tripsText(n)} – ${purpose}` : tripsText(n);
  };

  return (
    <div className={`grid grid-cols-1 gap-5 lg:items-start ${empty ? "" : "lg:grid-cols-[minmax(0,1fr)_22rem]"}`}>
      <div className="space-y-5">
        {empty ? emptyBox : (
          <section aria-labelledby="offer-items" className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="offer-items" className="text-xl font-bold text-slate-900">
                Вашата оферта
              </h2>
              <ClearButton onClear={onClear} />
            </div>
            <ol className="mt-4 divide-y divide-slate-200">
              {doc.items.map((item, i) => (
                <li key={item.id} className={`py-5 first:pt-0 last:pb-0 ${item.id === editingId ? "opacity-60" : ""}`}>
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                    <h3 className="min-w-32 flex-1 text-base font-bold text-slate-900">
                      {i + 1}. {item.title}
                    </h3>
                    <p className="shrink-0 text-right">
                      <span className="block text-base font-bold tabular-nums text-accent-dark">{euro(item.price100)}</span>
                      <span className="block text-base tabular-nums text-slate-600">{euro(item.price50)} при 50%</span>
                    </p>
                  </div>
                  <div className="mt-1.5 space-y-0.5 text-base leading-snug text-slate-600">
                    {item.lines.map((l) => (
                      <p key={l} className={l === BIG_WING_NOTE ? "rounded-lg bg-amber-50 px-2 py-1 font-semibold text-amber-900" : "wrap-anywhere"}>
                        {l}
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ITEM_BUTTON} onClick={() => onEdit(item.id)} aria-label={`Редактирай изделие ${i + 1}`}>
                      {item.id === editingId ? "Редактира се…" : "Редактирай"}
                    </button>
                    <button type="button" className={ITEM_BUTTON} onClick={() => onCopyItem(item.id)} aria-label={`Копирай изделие ${i + 1}`}>
                      Копирай
                    </button>
                    <button type="button" className={ITEM_BUTTON} onClick={() => onRemove(item.id)} aria-label={`Изтрий изделие ${i + 1}`}>
                      Изтрий
                    </button>
                    {doc.items.length > 1 ? (
                      <>
                        <button type="button" className={ITEM_BUTTON} disabled={i === 0} onClick={() => onMove(item.id, -1)} aria-label={`Премести изделие ${i + 1} нагоре`}>
                          ↑
                        </button>
                        <button type="button" className={ITEM_BUTTON} disabled={i === doc.items.length - 1} onClick={() => onMove(item.id, 1)} aria-label={`Премести изделие ${i + 1} надолу`}>
                          ↓
                        </button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
            {doc.items.length > 1 ? <BulkEditor onApply={onBulk} /> : null}
          </section>
        )}

        <section aria-labelledby="offer-transport" className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
          <h2 id="offer-transport" className="text-xl font-bold text-slate-900">
            Транспорт
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Къде е обектът?"
              value={transport.place}
              onChange={(place) =>
                onTransport({ place: place as TransportPlace, trips: "" })
              }
            >
              {transportPlaces(offer.items).map((p) => (
                <option key={p} value={p}>
                  {PLACE_LABELS[p]}
                </option>
              ))}
            </SelectField>
            {transport.place === "free" || transport.place === "none" ? null : (
              <SelectField label="Брой курсове" value={String(transport.trips)} onChange={(t) => onTransport({ trips: t === String(fewest) ? "" : t })}>
                {trips.map((t) => (
                  <option key={t} value={t}>
                    {tripsLabel(t)}
                  </option>
                ))}
              </SelectField>
            )}
            {transport.place === "outside" ? (
              <>
                <TextField label="Населено място" value={offer.transport.city} onChange={(city) => onTransport({ city })} placeholder="Например: Перник" />
                <NumberField
                  label="Разстояние в едната посока"
                  value={offer.transport.km}
                  onChange={(km) => onTransport({ km })}
                  unit="км"
                  placeholder="30"
                  issue={
                    tooFar
                      ? { level: "error", text: FAR_NOTE }
                      : needsKilometers(offer)
                        ? { level: "warning", text: "Въведете километрите, за да сметнем и транспорта." }
                        : undefined
                  }
                />
              </>
            ) : null}
          </div>
          <p className="mt-3 text-base leading-snug text-slate-600">
            {transport.place === "outside" ? (
              `${TRANSPORT.outside} Цената е при 100% аванс.`
            ) : transport.place === "free" ? (
              "Доставката в София е безплатна при поръчка на дограма с монтаж."
            ) : (
              TRANSPORT.sofia.split(". ")[0] + "."
            )}
          </p>
        </section>

        <section aria-labelledby="offer-client" className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
          <h2 id="offer-client" className="text-xl font-bold text-slate-900">
            Вашите данни <span className="font-normal text-slate-600">(по желание)</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField label="Име" value={offer.client.name} onChange={(name) => onClient({ name })} autoComplete="name" />
            <TextField label="Телефон или имейл" value={offer.client.contact} onChange={(contact) => onClient({ contact })} />
            <div className="sm:col-span-2">
              <TextField label="Адрес на обекта" value={offer.client.address} onChange={(address) => onClient({ address })} autoComplete="street-address" />
            </div>
          </div>
          <p className="mt-3 text-base leading-snug text-slate-600">
            {canSave
              ? "Офертата и данните се пазят само в този браузър до 30 дни след последната промяна. Не ги виждаме, докато не ни изпратите запитване. "
              : "Браузърът не позволява запазване. Изтеглете офертата като PDF, преди да затворите страницата. "}
            <Link href={LEGAL_ROUTES.cookies} className="font-semibold text-accent-dark underline underline-offset-4">
              Повече
            </Link>
          </p>
        </section>
      </div>

      {empty ? null : (
        <section aria-labelledby="offer-total" className="rounded-2xl bg-brand-900 p-5 text-white shadow-md sm:p-6 lg:sticky lg:top-24">
          <h2 id="offer-total" className="text-xl font-bold">
            Общо за офертата
          </h2>
          <dl className="mt-4 space-y-2 text-base">
            {doc.area ? (
              <div className="flex justify-between gap-4 text-white/85">
                <dt>Площ на дограмата</dt>
                <dd className="shrink-0 tabular-nums">{doc.area}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4 text-white/85">
              <dt className="wrap-anywhere">{doc.transport.label}</dt>
              <dd className="shrink-0 text-right tabular-nums">{doc.transport.value}</dd>
            </div>
            {doc.total ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-white/25 pt-3">
                  <dt>При 50% аванс</dt>
                  <dd className="shrink-0 text-xl font-bold tabular-nums">{euro(doc.total.price50)}</dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt className="font-semibold">При 100% аванс</dt>
                  <dd className="shrink-0 text-3xl font-bold tabular-nums">{euro(doc.total.price100)}</dd>
                </div>
              </>
            ) : null}
          </dl>
          {doc.total ? (
            <p className="mt-3 text-base leading-snug text-white/80">С ДДС, ориентировъчно. {ROUNDING_NOTE}</p>
          ) : (
            <p className="mt-3 border-t border-white/25 pt-3 text-base font-semibold leading-snug">
              {FAR.text}{" "}
              <a href={`tel:+359${FAR.phone.replace(/\s/g, "").slice(1)}`} className="whitespace-nowrap underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white">
                {FAR.phone}
              </a>
              .
            </p>
          )}
          <div className="mt-5 grid gap-2.5">
            <button type="button" onClick={onInquiry} className={`${DARK_BUTTON} bg-white text-brand-900 hover:bg-slate-100`}>
              Изпратете запитване
            </button>
            <button type="button" onClick={onPdf} disabled={busy} className={`${DARK_BUTTON} border border-white/50 text-white hover:bg-white/10`}>
              {busy ? "Подготвяме файла…" : "Изтегли PDF"}
            </button>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2.5">
              <button type="button" onClick={onPrint} className={`${DARK_BUTTON} border border-white/50 text-white hover:bg-white/10`}>
                Печат
              </button>
              <button type="button" onClick={onCopyText} className={`${DARK_BUTTON} border border-white/50 text-white hover:bg-white/10`}>
                Копирай
              </button>
            </div>
          </div>
          <p role="status" className="mt-3 min-h-5 text-base font-semibold">
            {message}
          </p>
        </section>
      )}
    </div>
  );
}

/** Изтрива и данните на клиента, затова първо пита. */
function ClearButton({ onClear }: { onClear: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={ITEM_BUTTON}>
        Изчисти всичко
      </button>
    );
  }
  return (
    <div role="group" aria-label="Изчистване на офертата" className="flex flex-wrap items-center gap-2">
      <p className="text-base font-semibold text-slate-900">Да изтрием ли изделията, данните Ви и бележките?</p>
      <button
        type="button"
        autoFocus
        className={ITEM_BUTTON}
        onClick={() => {
          setAsking(false);
          onClear();
        }}
      >
        Да, изчисти
      </button>
      <button type="button" className={ITEM_BUTTON} onClick={() => setAsking(false)}>
        Не
      </button>
    </div>
  );
}

function BulkEditor({ onApply }: { onApply: (change: BulkChange) => void }) {
  const [change, setChange] = useState<BulkChange>({ color: "", glass: "", install: "" });
  const [useGlass, setUseGlass] = useState(false);
  const ready = change.color || change.install || (useGlass && change.glass);
  return (
    <details className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70">
      <summary className="flex min-h-12 cursor-pointer items-center rounded-xl px-4 text-[16px] font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-accent-dark">
        Промени всички изделия наведнъж
      </summary>
      <div className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-2">
        <SelectField label="Цвят" value={change.color} onChange={(v) => setChange({ ...change, color: v as BulkChange["color"] })}>
          <option value="">Без промяна</option>
          <option value="white">{COLOR_LABELS.white}</option>
          <option value="colored">{COLOR_LABELS.colored}</option>
        </SelectField>
        <SelectField label="Монтаж" value={change.install} onChange={(v) => setChange({ ...change, install: v as BulkChange["install"] })}>
          <option value="">Без промяна</option>
          <option value="yes">С монтаж</option>
          <option value="no">Без монтаж</option>
        </SelectField>
        <SelectField
          label="Стъкло на дограмата"
          value={useGlass ? "change" : ""}
          onChange={(v) => {
            setUseGlass(v === "change");
            setChange({ ...change, glass: v === "change" ? change.glass || "bw-bw-24" : "" });
          }}
        >
          <option value="">Без промяна</option>
          <option value="change">Смени с…</option>
        </SelectField>
        {useGlass ? <GlassSelect label="Ново стъкло" value={change.glass || "bw-bw-24"} onChange={(glass) => setChange({ ...change, glass })} /> : null}
        <button type="button" disabled={!ready} className={`${SECONDARY_BUTTON} sm:col-span-2`} onClick={() => onApply(change)}>
          Приложи за всички
        </button>
      </div>
    </details>
  );
}
