"use client";

import { DOGRAMA_PRICES, type DogramaColor, type NetType } from "@/content/dogramaPrices";
import { ADAPTER_LABELS, COLOR_LABELS, floorLabel, NET_LABELS, SILL_LABELS, sillOptionLabel } from "@/content/dogramaTexts";
import { INSTALL_LIMITS } from "@/content/site";
import { isInsulatingGlass, type ExtraAdapterType } from "@/lib/dogramaCalc";
import {
  emptyRow,
  MAX_FLOOR,
  MAX_SIZE_ROWS,
  withExtrasGlass,
  type ExtrasForm,
  type Issues,
  type SillKey,
  type SizeRowForm,
} from "@/lib/dogramaForm";
import { Check, Choice, FIELD_GRID, NumberField, SECONDARY_BUTTON, SelectField, Step, TEXT_BUTTON, TextField } from "./fields";
import { GlassSelect } from "./GlassFields";
import { NetFields } from "./NetFields";

/** Первази, комарници, щори, стъкла и адаптори без нова дограма. */
export function ExtrasFields({
  form,
  issues,
  onChange,
}: {
  form: ExtrasForm;
  issues: Issues;
  onChange: (form: ExtrasForm) => void;
}) {
  const set = (patch: Partial<ExtrasForm>) => onChange({ ...form, ...patch });
  return (
    <div className="space-y-5">
      <Step n={1} title="Какво Ви трябва?">
        <Check
          checked={form.netOn}
          onChange={(netOn) => set({ netOn })}
          title="Комарник"
        >
          <NetFields net={form.net} types={Object.keys(NET_LABELS) as NetType[]} onChange={(net) => set({ net })} />
          <div className={FIELD_GRID}>
            <NumberField label="Ширина" value={form.net.width} onChange={(width) => set({ net: { ...form.net, width } })} issue={issues["net.width"]} placeholder="700" />
            <NumberField label="Височина" value={form.net.height} onChange={(height) => set({ net: { ...form.net, height } })} issue={issues["net.height"]} placeholder="1300" />
            <NumberField label="Брой" value={form.net.count} onChange={(count) => set({ net: { ...form.net, count } })} issue={issues["net.count"]} unit="бр." placeholder="1" />
          </div>
        </Check>
        <Check checked={form.sillsOn} onChange={(sillsOn) => set({ sillsOn })} title="Первази и козирки">
          {(Object.keys(SILL_LABELS) as SillKey[]).map((key) => (
            <div key={key} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_10rem]">
              <SelectField
                label={SILL_LABELS[key]}
                value={form.sills[key].id}
                onChange={(id) => set({ sills: { ...form.sills, [key]: { ...form.sills[key], id } } })}
              >
                <option value="">Без</option>
                {DOGRAMA_PRICES.sills[key].map((s) => (
                  <option key={s.id} value={s.id}>
                    {sillOptionLabel(key, s.id)}
                  </option>
                ))}
              </SelectField>
              <NumberField
                label="Дължина"
                value={form.sills[key].length}
                onChange={(length) => set({ sills: { ...form.sills, [key]: { ...form.sills[key], length } } })}
                issue={issues[`sills.${key}`]}
                disabled={!form.sills[key].id}
              />
              {form.install && form.sills[key].id && SILL_LIMITS[key] ? <LimitNote>{SILL_LIMITS[key]}</LimitNote> : null}
            </div>
          ))}
          {form.install && form.sills.external.id ? <OurFrames form={form} limit={INSTALL_LIMITS.sills} set={set} /> : null}
        </Check>
        <Check
          checked={form.blindsOn}
          onChange={(blindsOn) => set({ blindsOn })}
          title="Вътрешни щори"
          text="Монтират се пред стъклото с водачи от корда."
        >
          <SizeRows
            name="Щора"
            rows={form.blinds}
            issues={issues}
            prefix="blinds"
            onChange={(blinds) => set({ blinds })}
            hint="Щора под 0,5 м² се смята като 0,5 м²."
          />
        </Check>
        <Check
          checked={form.glassOn}
          onChange={(glassOn) => set({ glassOn })}
          title="Стъклопакети и стъкла"
          text="Когато сменяте само стъклото."
        >
          <GlassSelect label="Вид стъкло" value={form.glass.id} onChange={(id) => onChange(withExtrasGlass(form, id))} />
          {isInsulatingGlass(DOGRAMA_PRICES, form.glass.id) ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Check checked={form.glass.argon} onChange={(argon) => set({ glass: { ...form.glass, argon } })} title="С аргон" />
              <Check
                checked={form.glass.pvcSpacer}
                onChange={(pvcSpacer) => set({ glass: { ...form.glass, pvcSpacer } })}
                title="С PVC дистанционер"
              />
            </div>
          ) : null}
          <SizeRows
            name="Стъкло"
            rows={form.glass.rows}
            issues={issues}
            prefix="glass"
            onChange={(rows) => set({ glass: { ...form.glass, rows } })}
            hint="Стъкло под 0,5 м² се смята като 0,5 м²."
          />
          {form.install ? <OurFrames form={form} limit={INSTALL_LIMITS.glass} set={set} /> : null}
          {form.install && form.ourFrames ? (
            <SelectField
              label="На кой етаж е обектът?"
              value={form.glass.floor}
              onChange={(floor) => set({ glass: { ...form.glass, floor } })}
              hint="Качването без асансьор се заплаща на м² за всеки етаж над първия: до 4-ти етаж са 3 етажа."
            >
              <option value="1">Първи етаж или има асансьор</option>
              {Array.from({ length: MAX_FLOOR - 1 }, (_, i) => (
                <option key={i + 2} value={String(i + 2)}>
                  {floorLabel(i + 2)} без асансьор
                </option>
              ))}
            </SelectField>
          ) : null}
        </Check>
        <Check
          checked={form.adapterOn}
          onChange={(adapterOn) => set({ adapterOn })}
          title="Адаптор за свързване на рамки"
          text="Когато две рамки се срещат под ъгъл."
        >
          <SelectField
            label="Вид адаптор"
            value={form.adapter.type}
            onChange={(type) => set({ adapter: { ...form.adapter, type: type as ExtraAdapterType } })}
          >
            {(Object.keys(ADAPTER_LABELS) as ExtraAdapterType[]).map((t) => (
              <option key={t} value={t}>
                {ADAPTER_LABELS[t]}
              </option>
            ))}
          </SelectField>
          <div className={FIELD_GRID}>
            <NumberField
              label="Дължина"
              value={form.adapter.length}
              onChange={(length) => set({ adapter: { ...form.adapter, length } })}
              issue={issues["adapter.length"]}
            />
            <NumberField label="Брой" value={form.adapter.count} onChange={(count) => set({ adapter: { ...form.adapter, count } })} issue={issues["adapter.count"]} unit="бр." placeholder="1" />
          </div>
        </Check>
      </Step>

      <Step n={2} title="Цвят и монтаж">
        <Choice<DogramaColor>
          legend="Цвят"
          value={form.color}
          onChange={(color) => set({ color })}
          options={[
            { value: "white", title: COLOR_LABELS.white },
            { value: "colored", title: COLOR_LABELS.colored },
          ]}
        />
        <Choice
          legend="Искате ли да ги монтираме?"
          value={form.install ? "yes" : "no"}
          onChange={(v) => set({ install: v === "yes" })}
          options={[
            { value: "yes", title: "С монтаж" },
            { value: "no", title: "Без монтаж", text: "Само изработка." },
          ]}
        />
        <TextField
          label="Бележка"
          value={form.notes}
          onChange={(notes) => set({ notes })}
          placeholder="Например: спалня, 2-ри етаж"
          multiline
        />
      </Step>
    </div>
  );
}

/** Какво не се монтира върху вече монтирана дограма, чиято и да е тя. */
const SILL_LIMITS: Partial<Record<SillKey, string>> = {
  internal: `${INSTALL_LIMITS.internalSill} Цената му е без монтаж.`,
  canopy: `${INSTALL_LIMITS.canopy} Цената ѝ е без монтаж.`,
};

function LimitNote({ children }: { children: string }) {
  return <p className="rounded-lg bg-amber-50 px-3 py-2 text-base leading-snug text-amber-900 sm:col-span-2">{children}</p>;
}

/** Стъкла и външни первази монтираме само на дограма, монтирана от нас – затова питаме. */
function OurFrames({ form, limit, set }: { form: ExtrasForm; limit: string; set: (patch: Partial<ExtrasForm>) => void }) {
  return (
    <>
      <Check
        checked={form.ourFrames}
        onChange={(ourFrames) => set({ ourFrames })}
        title="Дограмата е монтирана от Лотос 98"
      />
      {form.ourFrames ? null : <LimitNote>{`${limit} Затова цената е без монтаж.`}</LimitNote>}
    </>
  );
}

function SizeRows({
  name,
  rows,
  issues,
  prefix,
  hint,
  onChange,
}: {
  name: string;
  rows: SizeRowForm[];
  issues: Issues;
  prefix: string;
  hint: string;
  onChange: (rows: SizeRowForm[]) => void;
}) {
  const setRow = (i: number, patch: Partial<SizeRowForm>) =>
    onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i}>
          {rows.length > 1 ? (
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold text-slate-700">
                {name} {i + 1}
              </p>
              <button
                type="button"
                className={TEXT_BUTTON}
                onClick={() => onChange(rows.filter((_, n) => n !== i))}
                aria-label={`Махни размер ${i + 1}`}
              >
                Махни
              </button>
            </div>
          ) : null}
          <div className={FIELD_GRID}>
            <NumberField label="Ширина" value={r.width} onChange={(width) => setRow(i, { width })} issue={issues[`${prefix}.${i}.width`]} />
            <NumberField label="Височина" value={r.height} onChange={(height) => setRow(i, { height })} issue={issues[`${prefix}.${i}.height`]} />
            <NumberField label="Брой" value={r.count} onChange={(count) => setRow(i, { count })} issue={issues[`${prefix}.${i}.count`]} unit="бр." />
          </div>
        </div>
      ))}
      <p className="text-base text-slate-600">{hint}</p>
      {rows.length < MAX_SIZE_ROWS ? (
        <button type="button" className={SECONDARY_BUTTON} onClick={() => onChange([...rows, emptyRow()])}>
          + Друг размер
        </button>
      ) : null}
    </div>
  );
}
