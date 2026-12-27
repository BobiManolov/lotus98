"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FIELD_GRID, IssueText } from "@/components/dograma/fields";
import { SectionHeading } from "@/components/SectionHeading";
import { ADVANCE_HINT } from "@/content/dogramaTexts";
import { useHideContactButtons } from "@/components/useHideContactButtons";
import type { NetType } from "@/content/dogramaPrices";
import { CONTACTS, LEAD_TIME, PRICES_VALID_FROM, SITE, SOFIA_DELIVERY_EUR, TRANSPORT, VISIT, VISIT_FEE_EUR, WARRANTY } from "@/content/site";
import type { Issue } from "@/lib/dogramaForm";
import { euro } from "@/lib/dogramaOffer";
import { at50, NET_EXTRAS, netLine } from "@/lib/netPricing";

// ── Types ─────────────────────────────────────────────────────────────────────

interface BasketItem {
  id: number;
  tp: NetType;
  label: string;
  wInput: number;
  hInput: number;
  rw: number;
  rh: number;
  isColor: boolean;
  qty: number;
  unitPrice: number;
  price: number;
  hasFrame: boolean;
  frameAdd: number;
  hasHinges: boolean;
}

const TYPE_LABELS: Record<NetType, string> = {
  static:  "Статичен комарник (25/17 мм)",
  window:  "Комарник на панти за прозорец (25/17 мм)",
  door:    "Комарник на панти за балконска врата (42/17 мм)",
  roller:  "Ролетен комарник",
  plisse:  "Комарник едностранно плисе",
  plisse2: "Комарник двустранно плисе",
};

// ── Sub-components ────────────────────────────────────────────────────────────

function Toggle({
  checked,
  disabled,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        // Полето за натискане е по-голямо от самия превключвател (before), за да се улучва с пръст.
        "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 before:absolute before:-inset-x-2 before:-inset-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark focus-visible:ring-offset-2",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        checked ? "bg-accent" : "bg-slate-200",
      ].join(" ")}
    >
      <span
        className={[
          "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
          checked ? "translate-x-5" : "translate-x-0",
        ].join(" ")}
      />
    </button>
  );
}

function CheckboxOption({
  checked,
  onChange,
  label,
  sublabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  sublabel?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={[
        "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark",
        checked
          ? "border-accent/40 bg-accent/[0.07]"
          : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-50",
      ].join(" ")}
    >
      <span
        className={[
          "flex h-[18px] w-[18px] min-w-[18px] items-center justify-center rounded-[5px] border transition-colors duration-150",
          checked ? "border-accent bg-accent" : "border-slate-300 bg-white",
        ].join(" ")}
        aria-hidden
      >
        {checked && (
          <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
            <path d="M2 6.5l3 2.5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {sublabel && <span className="mt-0.5 block text-xs text-slate-500">{sublabel}</span>}
      </span>
    </button>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

const FIELD_LABEL = "mb-1.5 block text-[13px] font-semibold uppercase tracking-wide text-slate-500";
const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-colors";

let idCounter = 0;

/** Поле за размер или брой. Докато се пише, грешка не се показва: „7“ по пътя към „700“ не е грешка. */
function NumberInput({
  id,
  label,
  value,
  placeholder,
  issue,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  issue?: Issue;
  onChange: (value: string) => void;
}) {
  const [typing, setTyping] = useState(false);
  const shown = typing ? undefined : issue;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={FIELD_LABEL}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={12}
        placeholder={placeholder}
        value={value}
        aria-invalid={shown?.level === "error" || undefined}
        aria-describedby={shown ? `${id}-issue` : undefined}
        onChange={(e) => {
          setTyping(true);
          onChange(e.target.value);
        }}
        onBlur={() => setTyping(false)}
        className={`${INPUT_CLASS} ${shown?.level === "error" ? "border-red-500!" : ""}`}
      />
      {shown ? <IssueText id={`${id}-issue`} issue={shown} onFix={onChange} /> : null}
    </div>
  );
}

export function KomarnitsiKalkulator() {
  const [form, setForm] = useState({
    tp: "static" as NetType,
    w: "",
    h: "",
    isColor: false,
    qty: "1",
    hasFrame: false,
    hasHinges: false,
  });
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [services, setServices] = useState({ montage: false, delivery: false, measurement: false });
  const [showHelp, setShowHelp] = useState(false);
  const [message, setMessage] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const closeHelpRef = useRef<HTMLButtonElement>(null);
  useHideContactButtons(sectionRef);

  useEffect(() => {
    if (!showHelp) return;
    const opener = helpButtonRef.current;
    closeHelpRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowHelp(false);
      // Единственият бутон в прозореца е „Затвори“: с Tab да не се излиза зад него.
      if (e.key === "Tab") {
        e.preventDefault();
        closeHelpRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [showHelp]);

  const isDoor = form.tp === "door";

  // ── Live preview ──────────────────────────────────────────────────────────
  const line = useMemo(
    () =>
      netLine({
        type: form.tp,
        width: form.w,
        height: form.h,
        count: form.qty,
        colored: form.isColor,
        frame: form.hasFrame,
        springHinges: form.hasHinges,
      }),
    [form],
  );
  const preview = line.quote && {
    unit: line.quote.unit,
    total: line.quote.unit * line.count,
    qty: line.count,
    rw: line.quote.tableWidth,
    rh: line.quote.tableHeight,
    wv: line.width,
    hv: line.height,
    frameAdd: line.quote.frameAdd,
  };
  /** При монтаж доставката е задължителна; като се махне монтажът, важи пак изборът на клиента. */
  const delivery = services.delivery || services.montage;

  // ── Totals ────────────────────────────────────────────────────────────────
  const totals = useMemo(() => {
    const sumItems = basket.reduce((s, i) => s + i.price, 0);
    const pieces = basket.reduce((s, i) => s + i.qty, 0);
    const montage = services.montage ? pieces * NET_EXTRAS.install : 0;
    const deliveryFee = delivery ? SOFIA_DELIVERY_EUR : 0;
    const measurement = services.measurement ? VISIT_FEE_EUR : 0;
    return {
      sumItems,
      pieces,
      montage,
      grand: sumItems + montage + deliveryFee + measurement,
      // Доставката и огледът са с една цена, независимо от аванса.
      grand50: at50(sumItems + montage) + deliveryFee + measurement,
    };
  }, [basket, services, delivery]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  function handleTypeChange(tp: NetType) {
    setForm((f) => ({ ...f, tp, hasFrame: false, hasHinges: false }));
  }

  function addToBasket() {
    if (!preview) {
      setMessage(line.filled ? "Поправете отбелязаното поле и опитайте отново." : "Въведете широчина и височина.");
      const { width, height } = line.issues;
      document.getElementById(!form.w.trim() || width?.level === "error" ? "kk-w" : !form.h.trim() || height?.level === "error" ? "kk-h" : "kk-qty")?.focus();
      return;
    }
    const { qty, unit: unitPrice, frameAdd } = preview;

    const item: BasketItem = {
      id: ++idCounter,
      tp: form.tp,
      label: TYPE_LABELS[form.tp],
      wInput: preview.wv, hInput: preview.hv,
      rw: preview.rw, rh: preview.rh,
      isColor: form.isColor,
      qty,
      unitPrice,
      price: unitPrice * qty,
      hasFrame: form.hasFrame, frameAdd,
      hasHinges: form.hasHinges,
    };

    setMessage("");
    setBasket((b) => [...b, item]);
    setForm((f) => ({ ...f, w: "", h: "", qty: "1", hasFrame: false, hasHinges: false }));
  }

  function removeFromBasket(id: number) {
    setBasket((b) => b.filter((i) => i.id !== id));
  }

  function handleMontageChange(v: boolean) {
    setServices((s) => ({ ...s, montage: v }));
  }

  function handlePrint() {
    if (basket.length === 0) {
      setMessage("Първо добавете поне един комарник към поръчката.");
      return;
    }
    const { pieces, montage, grand, grand50 } = totals;
    const hasMont = services.montage;
    const hasDeliv = delivery;
    const hasMeas = services.measurement;

    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} г.`;
    const timeStr = `${pad(d.getHours())}:${pad(d.getMinutes())} ч.`;

    const tableRows = basket
      .map((item, i) => {
        const wRound = item.wInput !== item.rw ? `<br><span style="color:#888;font-size:11px;">табл. ${item.rw} мм</span>` : "";
        const hRound = item.hInput !== item.rh ? `<br><span style="color:#888;font-size:11px;">табл. ${item.rh} мм</span>` : "";
        const bg = i % 2 === 1 ? "background:#fafafa;" : "";
        let extras = "";
        if (item.hasFrame || item.hasHinges) {
          const p: string[] = [];
          if (item.hasFrame) p.push(`Каса +${item.frameAdd} €`);
          if (item.hasHinges) p.push(`Напрегнати панти +${NET_EXTRAS.springHinges} €`);
          extras = `<br><span style="color:#143e4a;font-size:11px;">${p.join(" · ")}</span>`;
        }
        return `<tr style="${bg}">
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;">${item.label}${extras}<br><span style="color:#888;font-size:11px;">${item.isColor ? "Цветен" : "Бял"}</span></td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:center;">${item.wInput}${wRound}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:center;">${item.hInput}${hRound}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:center;">${item.qty}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:right;">${euro(item.unitPrice)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:right;font-weight:600;">${euro(item.price)}</td>
        </tr>`;
      })
      .join("");

    let servicesSection = "";
    if (hasMont || hasDeliv || hasMeas) {
      let rows = "";
      if (hasMont) rows += `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:12px;">Монтаж (${pieces} бр. × ${NET_EXTRAS.install} €)</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:right;font-weight:600;">${euro(montage)}</td></tr>`;
      if (hasDeliv) rows += `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:12px;">Доставка в гр. София</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:12px;text-align:right;font-weight:600;">${SOFIA_DELIVERY_EUR} €</td></tr>`;
      if (hasMeas) rows += `<tr><td style="padding:6px 10px;font-size:12px;">Вземане на размери и консултация в гр. София</td><td style="padding:6px 10px;font-size:12px;text-align:right;font-weight:600;">${VISIT_FEE_EUR} €</td></tr>`;
      servicesSection = `<p style="font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#143e4a;margin:20px 0 8px;">Допълнителни услуги</p><table style="width:100%;border-collapse:collapse;border:1px solid #eee;"><tbody>${rows}</tbody></table>`;
    }

    const html = `<!DOCTYPE html><html lang="bg"><head><meta charset="UTF-8"><title>Оферта_Лотос98</title>
<style>@page{margin:14mm 16mm;size:A4;}body{font-family:Arial,sans-serif;font-size:13px;color:#1a1a1a;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}*{box-sizing:border-box;}</style>
</head><body>
<table style="width:100%;border-collapse:collapse;border-bottom:2px solid #143e4a;padding-bottom:14px;margin-bottom:20px;">
  <tr>
    <td style="vertical-align:top;padding-bottom:14px;"><div style="font-size:22px;font-weight:700;color:#143e4a;letter-spacing:0.05em;margin-bottom:5px;">${SITE.name}</div><div style="font-size:11px;color:#555;line-height:1.7;">${CONTACTS.officeLozenets.addressLines.join(", ")} (${CONTACTS.officeLozenets.hoursShort})<br>${CONTACTS.production.addressLines.join(", ")} (${CONTACTS.production.hoursShort})<br>GSM: ${CONTACTS.officeLozenets.phones[0]} · ${CONTACTS.production.phones[0]}<br>${CONTACTS.officeLozenets.email}</div></td>
    <td style="vertical-align:top;text-align:right;padding-bottom:14px;"><div style="font-size:24px;font-weight:700;color:#1a1a1a;margin-bottom:5px;">Ценова оферта</div><div style="font-size:12px;color:#555;">Дата: ${dateStr} · ${timeStr}</div><div style="font-size:11px;color:#143e4a;margin-top:4px;">Цени с ДДС, при 100% аванс · Валидни от ${PRICES_VALID_FROM}</div></td>
  </tr>
</table>
<p style="font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#143e4a;margin:0 0 8px;">Комарници</p>
<table style="width:100%;border-collapse:collapse;border:1px solid #eee;">
  <thead><tr style="background:#143e4a;">
    <th style="padding:8px 10px;text-align:left;font-size:11px;color:#fff;font-weight:500;">Вид комарник</th>
    <th style="padding:8px 10px;text-align:center;font-size:11px;color:#fff;font-weight:500;">Широчина (мм)</th>
    <th style="padding:8px 10px;text-align:center;font-size:11px;color:#fff;font-weight:500;">Височина (мм)</th>
    <th style="padding:8px 10px;text-align:center;font-size:11px;color:#fff;font-weight:500;">Брой</th>
    <th style="padding:8px 10px;text-align:right;font-size:11px;color:#fff;font-weight:500;">Ед. цена</th>
    <th style="padding:8px 10px;text-align:right;font-size:11px;color:#fff;font-weight:500;">Сума</th>
  </tr></thead>
  <tbody>${tableRows}</tbody>
</table>
${servicesSection}
<div style="margin-top:20px;border-top:2px solid #143e4a;padding-top:14px;text-align:right;">
  <div style="font-size:12px;color:#555;margin-bottom:4px;">Обща сума при 100% аванс (${pieces} бр. комарници)</div>
  <div style="font-size:32px;font-weight:700;color:#143e4a;line-height:1;">${euro(grand)}</div>
  <div style="font-size:13px;color:#555;margin-top:6px;">При 50% аванс: <strong>${euro(grand50)}</strong></div>
</div>
<div style="margin-top:24px;font-size:11px;color:#777;line-height:1.6;border-top:1px solid #eee;padding-top:12px;">
  Срок за изработка на комарници: ${LEAD_TIME.nets}.<br>
  ${TRANSPORT.sofia} ${TRANSPORT.outside}<br>
  ${VISIT.free} ${VISIT.fee}<br>
  ${WARRANTY.short}<br>
  Забележка: При закръгляне на размерите нагоре стойностите „табл.“ показват таблично закръгления размер, по който е определена цената. Цените са с включен ДДС. Офертата е изготвена на ${dateStr} в ${timeStr}
</div>
</body></html>`;

    const w = window.open("", "_blank", "width=794,height=1123");
    if (!w) {
      setMessage("Браузърът спря новия прозорец. Разрешете изскачащите прозорци за този сайт и опитайте отново.");
      return;
    }
    setMessage("");
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const frameHintPrice = NET_EXTRAS.frame[form.isColor ? "colored" : "white"];

  return (
    <section ref={sectionRef} id="kalkulator" className="scroll-mt-24 border-t border-slate-200/80 bg-[#f8f9fa] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">

        {/* Heading row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading align="start" titleClassName="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Калкулатор за комарници
          </SectionHeading>
          <button
            ref={helpButtonRef}
            type="button"
            onClick={() => setShowHelp(true)}
            className="mb-1 flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-200/90 bg-transparent px-5 py-3 text-[16px] font-semibold text-[#444] transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-[13px] font-bold text-slate-500" aria-hidden>?</span>
            Как работи?
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Цените са с ДДС и са <strong className="font-semibold text-slate-900">при 100% аванс</strong>. Цената при 50%
          аванс е показана до тях. Валидни от {PRICES_VALID_FROM}
        </p>
        <p className="mt-1 text-sm text-slate-600">{ADVANCE_HINT}</p>

        {/* Main grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* ── LEFT: Add form ── */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="mb-5 border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
              Добавяне на комарник
            </h3>

            <div className="space-y-4">
              {/* Type */}
              <div>
                <label htmlFor="kk-tp" className={FIELD_LABEL}>Вид комарник</label>
                <div className="relative">
                  <select
                    id="kk-tp"
                    value={form.tp}
                    onChange={(e) => handleTypeChange(e.target.value as NetType)}
                    className={INPUT_CLASS + " cursor-pointer appearance-none pr-9"}
                  >
                    <option value="static">Статичен комарник — профил 25/17 мм</option>
                    <option value="window">Комарник на панти за прозорец — 25/17 мм</option>
                    <option value="door">Комарник на панти за балконска врата — 42/17 мм</option>
                    <option value="roller">Ролетен комарник</option>
                    <option value="plisse">Комарник едностранно плисе</option>
                    <option value="plisse2">Комарник двустранно плисе</option>
                  </select>
                  <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              {/* Width + Height */}
              <div>
                <div className={FIELD_GRID}>
                  <NumberInput id="kk-w" label="Широчина (мм)" placeholder="напр. 700" value={form.w} issue={line.issues.width} onChange={(w) => setForm((f) => ({ ...f, w }))} />
                  <NumberInput id="kk-h" label="Височина (мм)" placeholder="напр. 1400" value={form.h} issue={line.issues.height} onChange={(h) => setForm((f) => ({ ...f, h }))} />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-slate-600">Мерете в милиметри: 70 см са 700 мм.</p>
              </div>

              {/* Color + Qty */}
              <div className={FIELD_GRID}>
                <div>
                  <label htmlFor="kk-color" className={FIELD_LABEL}>Цвят</label>
                  <div className="relative">
                    <select
                      id="kk-color"
                      value={form.isColor ? "color" : "white"}
                      onChange={(e) => setForm((f) => ({ ...f, isColor: e.target.value === "color" }))}
                      className={INPUT_CLASS + " cursor-pointer appearance-none pr-9"}
                    >
                      <option value="white">Бял</option>
                      <option value="color">Цветен (+{NET_EXTRAS.coloredPercent}%)</option>
                    </select>
                    <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                <NumberInput id="kk-qty" label="Брой (бр.)" placeholder="1" value={form.qty} issue={line.issues.count} onChange={(qty) => setForm((f) => ({ ...f, qty }))} />
              </div>

              {/* Door-only extras */}
              {isDoor && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-[13px] font-semibold uppercase tracking-wide text-accent-dark">
                    Допълнителни опции за врата
                  </p>
                  <CheckboxOption
                    checked={form.hasFrame}
                    onChange={(v) => setForm((f) => ({ ...f, hasFrame: v }))}
                    label="С каса от профил 25/17 мм"
                    sublabel={`+${frameHintPrice} €`}
                  />
                  <CheckboxOption
                    checked={form.hasHinges}
                    onChange={(v) => setForm((f) => ({ ...f, hasHinges: v }))}
                    label="С напрегнати панти"
                    sublabel={`+${NET_EXTRAS.springHinges} €`}
                  />
                </div>
              )}

              {/* Preview */}
              <div aria-live="polite">
                  {preview ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-accent/25 bg-accent/[0.07] px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-500">
                          {preview.wv}
                          {preview.wv !== preview.rw && (
                            <span className="ml-1 inline-block rounded-full bg-accent/20 px-1.5 py-px text-[13px] font-semibold text-accent-dark">
                              ↑ {preview.rw}
                            </span>
                          )}
                          {" × "}
                          {preview.hv}
                          {preview.hv !== preview.rh && (
                            <span className="ml-1 inline-block rounded-full bg-accent/20 px-1.5 py-px text-[13px] font-semibold text-accent-dark">
                              ↑ {preview.rh}
                            </span>
                          )}
                          {" мм"}
                          {form.isColor && " · цветен"}
                        </p>
                        {preview.wv !== preview.rw || preview.hv !== preview.rh ? (
                          <p className="mt-0.5 text-xs text-slate-600">↑ Цената е за следващия по-голям размер от таблицата.</p>
                        ) : null}
                        {(preview.frameAdd > 0 || form.hasHinges) && (
                          <p className="mt-0.5 text-xs text-accent-dark">
                            {preview.frameAdd > 0 && `+ каса ${preview.frameAdd} €`}
                            {preview.frameAdd > 0 && form.hasHinges && " · "}
                            {form.hasHinges && `+ напрегнати панти ${NET_EXTRAS.springHinges} €`}
                          </p>
                        )}
                        {preview.qty > 1 && (
                          <p className="mt-0.5 text-xs text-slate-500">{preview.qty} бр. × {euro(preview.unit)}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold tabular-nums text-accent-dark">{euro(preview.total)}</p>
                        <p className="text-xs tabular-nums text-slate-600">{euro(at50(preview.total))} при 50% аванс</p>
                      </div>
                    </div>
                  ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={addToBasket}
              className="mt-5 w-full rounded-xl bg-brand-800 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-brand-900 hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              + Добави към поръчката
            </button>
            <p role="status" className="mt-2 text-sm font-semibold text-red-800 empty:hidden">{message}</p>
          </div>

          {/* ── RIGHT: Basket + Services + Total ── */}
          <div className="flex flex-col gap-4">

            {/* Basket */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
                Поръчка
              </h3>
              {basket.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">Все още няма добавени комарници.</p>
              ) : (
                <ul className="space-y-0 divide-y divide-slate-100">
                  {basket.map((item, i) => (
                    <li key={item.id} className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="mt-0.5 flex h-6 w-6 min-w-6 items-center justify-center rounded-full bg-accent-dark text-xs font-semibold text-white">
                        {i + 1}
                      </span>
                      <div className="min-w-32 flex-1">
                        <p className="text-sm font-medium text-slate-800">{item.label}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.qty > 1 && <strong className="text-slate-700">{item.qty} бр. · </strong>}
                          {item.wInput}
                          {item.wInput !== item.rw && (
                            <span className="ml-1 inline-block rounded-full bg-slate-100 px-1.5 py-px text-[13px] font-semibold text-slate-500">↑ {item.rw}</span>
                          )}
                          {" × "}
                          {item.hInput}
                          {item.hInput !== item.rh && (
                            <span className="ml-1 inline-block rounded-full bg-slate-100 px-1.5 py-px text-[13px] font-semibold text-slate-500">↑ {item.rh}</span>
                          )}
                          {" мм · "}
                          {item.isColor ? <span className="text-accent-dark">цветен</span> : "бял"}
                        </p>
                        {(item.hasFrame || item.hasHinges) && (
                          <p className="mt-0.5 text-xs text-accent-dark">
                            {item.hasFrame && `+ каса ${item.frameAdd} €`}
                            {item.hasFrame && item.hasHinges && " · "}
                            {item.hasHinges && `+ напрегнати панти ${NET_EXTRAS.springHinges} €`}
                          </p>
                        )}
                        {item.qty > 1 && (
                          <p className="mt-0.5 text-xs text-slate-400">{item.qty} × {euro(item.unitPrice)}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold tabular-nums text-accent-dark">{euro(item.price)}</p>
                        <p className="text-xs tabular-nums text-slate-600">{euro(at50(item.price))} при 50%</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.id)}
                        aria-label={`Премахни комарник ${i + 1}`}
                        className="-mr-2 -mt-2 flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-xl text-slate-500 transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-accent-dark"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Services */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="mb-4 border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
                Допълнителни услуги
              </h3>
              <div className="space-y-0 divide-y divide-slate-100">
                {/* Montage */}
                <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">Монтаж</p>
                    <p className="text-xs text-slate-500">
                      {basket.length > 0 ? `${totals.pieces} × ${NET_EXTRAS.install} € = ${euro(totals.pieces * NET_EXTRAS.install)}` : `+${NET_EXTRAS.install} € за всеки комарник`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="whitespace-nowrap text-sm tabular-nums text-slate-500">
                      {services.montage && basket.length > 0 ? euro(totals.montage) : "—"}
                    </span>
                    <Toggle
                      checked={services.montage}
                      onChange={handleMontageChange}
                      ariaLabel="Монтаж"
                    />
                  </div>
                </div>
                {/* Delivery */}
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">Доставка в гр. София</p>
                    <p className="text-xs text-slate-500">+{SOFIA_DELIVERY_EUR} € еднократно</p>
                    {services.montage && (
                      <span className="mt-1 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[13px] font-medium text-accent-dark">
                        задължителна
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="whitespace-nowrap text-sm tabular-nums text-slate-500">
                      {delivery ? `${SOFIA_DELIVERY_EUR} €` : "—"}
                    </span>
                    <Toggle
                      checked={delivery}
                      disabled={services.montage}
                      onChange={(v) => setServices((s) => ({ ...s, delivery: v }))}
                      ariaLabel="Доставка"
                    />
                  </div>
                </div>
                {/* Measurement */}
                <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">Вземане на размери и консултация</p>
                    <p className="text-xs text-slate-500">+{VISIT_FEE_EUR} € еднократно · гр. София</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="whitespace-nowrap text-sm tabular-nums text-slate-500">
                      {services.measurement ? `${VISIT_FEE_EUR} €` : "—"}
                    </span>
                    <Toggle
                      checked={services.measurement}
                      onChange={(v) => setServices((s) => ({ ...s, measurement: v }))}
                      ariaLabel="Вземане на размери"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Total */}
            {basket.length > 0 && (
              <div className="rounded-2xl bg-brand-900 px-6 py-5 shadow-md">
                <div className="mb-3 space-y-1.5">
                  <div className="flex flex-wrap justify-between gap-x-4 text-sm text-white/75">
                    <span>Комарници ({totals.pieces} бр.)</span>
                    <span className="text-white/90 font-medium">{euro(totals.sumItems)}</span>
                  </div>
                  {services.montage && (
                    <div className="flex flex-wrap justify-between gap-x-4 text-sm text-white/75">
                      <span>Монтаж ({totals.pieces} × {NET_EXTRAS.install} €)</span>
                      <span className="text-white/90 font-medium">{euro(totals.montage)}</span>
                    </div>
                  )}
                  {delivery && (
                    <div className="flex flex-wrap justify-between gap-x-4 text-sm text-white/75">
                      <span>Доставка</span>
                      <span className="text-white/90 font-medium">{SOFIA_DELIVERY_EUR} €</span>
                    </div>
                  )}
                  {services.measurement && (
                    <div className="flex flex-wrap justify-between gap-x-4 text-sm text-white/75">
                      <span>Вземане на размери</span>
                      <span className="text-white/90 font-medium">{VISIT_FEE_EUR} €</span>
                    </div>
                  )}
                </div>
                <hr className="border-white/20" />
                <div className="mt-3 flex items-baseline gap-3 flex-wrap">
                  <span className="text-4xl font-bold tabular-nums text-white">{euro(totals.grand)}</span>
                  <span className="text-sm text-white/85">при 100% аванс</span>
                </div>
                <p className="mt-2 text-sm text-white/85">
                  При 50% аванс: <strong className="font-semibold tabular-nums text-white">{euro(totals.grand50)}</strong>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Print button */}
        <button
          type="button"
          onClick={handlePrint}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden>
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Печат / Запази като PDF
        </button>
      </div>

      {/* Instructions modal */}
      {showHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kk-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 id="kk-modal-title" className="text-lg font-semibold text-slate-900">Инструкция за работа</h3>
              <button
                ref={closeHelpRef}
                type="button"
                onClick={() => setShowHelp(false)}
                aria-label="Затвори"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden>
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="max-h-[72vh] space-y-5 overflow-y-auto px-6 py-5">
              {[
                {
                  n: "1",
                  title: "Изберете вид комарник",
                  text: "От полето „Вид комарник“ изберете желания тип — статичен, на панти за прозорец, на панти за балконска врата, ролетен, едностранно или двустранно плисе.",
                },
                {
                  n: "2",
                  title: "Въведете размерите",
                  text: "Въведете широчината и височината в милиметри. Ако размерите не съвпадат точно с таблична стойност, програмата автоматично закръглява нагоре и го отбелязва.",
                },
                {
                  n: "3",
                  title: "Изберете цвят и брой",
                  text: `Изберете бял или цветен комарник — цветният вариант е с ${NET_EXTRAS.coloredPercent}% по-скъп. Въведете желания брой.`,
                },
                {
                  n: "4",
                  title: "Добавете към поръчката",
                  text: "Натиснете „+ Добави към поръчката“. Можете да добавите множество комарници с различни размери и видове.",
                },
                {
                  n: "5",
                  title: "Изберете допълнителни услуги",
                  text: `При нужда включете монтаж (${NET_EXTRAS.install} €/бр.), доставка (${SOFIA_DELIVERY_EUR} € еднократно) или вземане на размери (${VISIT_FEE_EUR} € еднократно). При включен монтаж доставката е задължителна.`,
                },
                {
                  n: "6",
                  title: "Запазете офертата",
                  text: "Натиснете „Печат / Запази като PDF“ за разпечатка или запазване на офертата в PDF формат.",
                },
              ].map((step) => (
                <div key={step.n} className="flex gap-4">
                  <span className="flex h-7 w-7 min-w-7 items-center justify-center rounded-full bg-accent-dark text-xs font-semibold text-white">
                    {step.n}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
