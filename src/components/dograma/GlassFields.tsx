"use client";

import { DOGRAMA_PRICES, type GlassGroup } from "@/content/dogramaPrices";
import {
  FEATURED_GLASS,
  GLASS_GROUP_LABELS,
  NO_GLASS_LABEL,
  PANEL_LABEL,
  PANEL_MIRROR_LABEL,
} from "@/content/dogramaTexts";
import { GLASS_NONE, GLASS_PANEL, GLASS_PANEL_MIRROR, type GlassId } from "@/lib/dogramaCalc";
import { Choice, SelectField } from "./fields";

const GROUPS = Object.keys(GLASS_GROUP_LABELS) as GlassGroup[];

export function GlassSelect({
  label,
  value,
  onChange,
  allowNone,
  hint,
}: {
  label: string;
  value: GlassId;
  onChange: (id: GlassId) => void;
  allowNone?: boolean;
  hint?: string;
}) {
  return (
    <SelectField label={label} value={value} onChange={onChange} hint={hint}>
      {GROUPS.map((group) => (
        <optgroup key={group} label={GLASS_GROUP_LABELS[group]}>
          {DOGRAMA_PRICES.glass
            .filter((g) => g.group === group)
            .map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
        </optgroup>
      ))}
      <optgroup label="Плътен пълнеж">
        <option value={GLASS_PANEL}>{PANEL_LABEL}</option>
        <option value={GLASS_PANEL_MIRROR}>{PANEL_MIRROR_LABEL}</option>
        {allowNone ? <option value={GLASS_NONE}>{NO_GLASS_LABEL}</option> : null}
      </optgroup>
    </SelectField>
  );
}

/** Четири чести избора като бутони и пълен списък под тях. */
export function GlassChoice({
  value,
  onChange,
  priceOf,
}: {
  value: GlassId;
  onChange: (id: GlassId) => void;
  priceOf: (id: GlassId) => string | undefined;
}) {
  return (
    <>
      <Choice<GlassId>
        legend="Стъклопакет"
        value={value}
        onChange={onChange}
        options={FEATURED_GLASS.map((g) => ({ value: g.id, title: g.title, text: g.text, price: priceOf(g.id) }))}
      />
      <GlassSelect
        label="Всички стъкла и пълнежи"
        value={value}
        onChange={onChange}
        allowNone
        hint="Тук са и матираните, цветните, огледалните и единичните стъкла."
      />
    </>
  );
}
