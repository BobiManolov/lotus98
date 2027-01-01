"use client";

import { DOGRAMA_PRICES, type DogramaColor } from "@/content/dogramaPrices";
import {
  COLOR_LABELS,
  CYLINDER_LABELS,
  DEMOLITION_LABELS,
  DOOR_TRIM_LABELS,
  FRAME_PROFILE_LABELS,
  NET_LABELS,
  SILL_LABELS,
  sillOptionLabel,
  THRESHOLD_LABELS,
} from "@/content/dogramaTexts";
import {
  allowedNets,
  allowsTilt,
  isDoor,
  isPvc,
  isPvcWindow,
  isSliding,
  type Demolition,
  type ProductId,
} from "@/lib/dogramaCalc";
import {
  effectiveWings,
  emptyNet,
  emptyWing,
  hasErrors,
  hasInsulatingGlass,
  isManual,
  layoutsFor,
  layoutSizes,
  MAX_DIVIDER_KINDS,
  MAX_WING_KINDS,
  num,
  samePanes,
  toLayout,
  toManual,
  toWithoutFrame,
  withGlass,
  withProduct,
  type Issues,
  type SillKey,
  type WindowForm,
  type WingForm,
} from "@/lib/dogramaForm";
import { euro, priceWindow } from "@/lib/dogramaOffer";
import { Check, Choice, FIELD_GRID, IssueText, NumberField, SECONDARY_BUTTON, SelectField, Step, TEXT_BUTTON, TextField } from "./fields";
import { GlassChoice, GlassSelect } from "./GlassFields";
import { NetFields } from "./NetFields";
import { LayoutIcon, WindowDrawing } from "./WindowDrawing";

type Kind = "window" | "door" | "sliding";
const kindOf = (p: ProductId): Kind => (isSliding(p) ? "sliding" : isDoor(p) ? "door" : "window");
const SILL_KEYS = Object.keys(SILL_LABELS) as SillKey[];

export function WindowFields({
  form,
  issues,
  onChange,
}: {
  form: WindowForm;
  issues: Issues;
  onChange: (form: WindowForm) => void;
}) {
  const set = (patch: Partial<WindowForm>) => onChange({ ...form, ...patch });
  const pvc = isPvc(form.product);
  const kind = kindOf(form.product);
  const aluplast = form.product === "aluplast" || form.product === "aluplastDoor";
  const framed = !form.withoutFrame;
  const manual = isManual(form);
  const layouts = layoutsFor(form.product);
  const layoutIndex = manual ? -1 : layouts.findIndex((l) => samePanes(l.panes, form.panes));
  const sizes = manual ? null : layoutSizes(form);

  const current = hasErrors(issues) ? undefined : priceWindow(form)?.price100;
  /** С колко евро ще се промени цената при 100% аванс, ако се избере това. */
  const change = (patch: Partial<WindowForm>): string | undefined => {
    if (current === undefined) return undefined;
    const next = priceWindow({ ...form, ...patch })?.price100;
    if (next === undefined || next === current) return undefined;
    return next > current ? `+ ${euro(next - current)}` : `− ${euro(current - next)}`;
  };

  function pickProduct(material: "pvc" | "al", nextKind: Kind) {
    let product: ProductId;
    if (material === "pvc") {
      if (nextKind === "door") product = aluplast ? "aluplastDoor" : "vivaplastDoor";
      else product = aluplast ? "aluplast" : "vivaplast";
    } else {
      product = nextKind === "door" ? "alDoor" : nextKind === "sliding" ? "alSlidingDouble" : "alWindow";
    }
    onChange(withProduct(form, product));
  }

  const wings = effectiveWings(form);
  const openCount = manual ? 0 : (sizes?.wingCount ?? form.panes.filter((p) => p === "open").length);
  const setWing = (i: number, patch: Partial<WingForm>) =>
    set({ wings: form.wings.map((w, n) => (n === i ? { ...w, ...patch } : w)) });
  const setSill = (key: SillKey, patch: Partial<{ id: string; offset: string }>) =>
    set({ sills: { ...form.sills, [key]: { ...form.sills[key], ...patch } } });

  return (
    <div className="space-y-5">
      <Step n={1} title="Какво ви трябва?">
        <Choice
          legend="Материал"
          value={pvc ? "pvc" : "al"}
          onChange={(m) => pickProduct(m, kind)}
          options={[
            { value: "pvc", title: "PVC", text: "5-камерен профил." },
            { value: "al", title: "Алуминий", text: "Студен алуминий, тоест без топлоизолация: за врати, тераси и вътрешни прегради." },
          ]}
        />
        <Choice<Kind>
          legend="Вид изделие"
          value={kind}
          columns={pvc ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}
          onChange={(k) => pickProduct(pvc ? "pvc" : "al", k)}
          options={[
            { value: "window", title: "Прозорец или балконска врата", text: "Крила на панти и неподвижни части." },
            { value: "door", title: "Врата с брава", text: "Заключва се с ключ или WC патрон." },
            ...(pvc ? [] : [{ value: "sliding" as const, title: "Плъзгаща", text: "Крилата се движат по релса." }]),
          ]}
          hint={pvc && kind === "door" ? "Ако няма да се заключва, изберете „Прозорец или балконска врата“ – обковът е различен." : undefined}
        />
        {pvc ? (
          <Choice
            legend="Профил"
            value={aluplast ? "aluplast" : "vivaplast"}
            onChange={(p) =>
              onChange(
                withProduct(
                  form,
                  kind === "door" ? (p === "aluplast" ? "aluplastDoor" : "vivaplastDoor") : (p as ProductId),
                ),
              )
            }
            options={[
              {
                value: "vivaplast",
                title: "Вива пласт",
                text: "Български профил.",
                price: aluplast ? change({ product: kind === "door" ? "vivaplastDoor" : "vivaplast" }) : undefined,
              },
              {
                value: "aluplast",
                title: "Алупласт",
                text: "Немски профил.",
                price: aluplast ? undefined : change({ product: kind === "door" ? "aluplastDoor" : "aluplast" }),
              },
            ]}
          />
        ) : null}
        {kind === "sliding" ? (
          <Choice<ProductId>
            legend="Релса"
            columns="grid-cols-1 sm:grid-cols-3"
            value={form.product}
            onChange={(p) => onChange(withProduct(form, p))}
            options={[
              { value: "alSlidingSingle", title: "Единична", text: "Крилото се плъзга пред стената." },
              { value: "alSlidingDouble", title: "Двойна", text: "Крилата се разминават в две линии." },
              { value: "alSlidingTriple", title: "Тройна", text: "Крилата се разминават в три линии." },
            ]}
            hint="Плъзгащите системи не са подходящи за помещения, които се отопляват през цялата зима."
          />
        ) : null}
        <Choice<DogramaColor>
          legend="Цвят"
          value={form.color}
          onChange={(color) => set({ color })}
          options={[
            { value: "white", title: COLOR_LABELS.white, price: change({ color: "white" }) },
            { value: "colored", title: COLOR_LABELS.colored, price: change({ color: "colored" }) },
          ]}
        />
      </Step>

      <Step n={2} title="Размери и разделяне">
        {framed ? (
          <div className={`${FIELD_GRID} gap-y-4 sm:grid-cols-[1fr_1fr_8rem]`}>
            <NumberField
              label={form.product === "alSlidingSingle" ? "Ширина на релсата" : "Ширина"}
              value={form.width}
              onChange={(width) => set({ width })}
              issue={issues.width}
              placeholder="1500"
            />
            <NumberField
              label="Височина"
              value={form.height}
              onChange={(height) => set({ height })}
              issue={issues.height}
              placeholder="1400"
            />
            <NumberField
              label="Брой еднакви"
              value={form.count}
              onChange={(count) => set({ count })}
              issue={issues.count}
              unit="бр."
              placeholder="1"
            />
            <p className="col-span-full text-base leading-snug text-slate-600">
              Мерете в милиметри: 1 метър е 1000 мм, 120 см са 1200 мм.{" "}
              {form.product === "alSlidingSingle"
                ? "При единичната релса рамката е двойно по-широка от отвора, за да може крилото да се прибере."
                : "Това е външният размер на рамката. Точните размери ги вземаме ние при огледа."}
            </p>
          </div>
        ) : null}

        <WindowDrawing form={form} className="mx-auto block w-full max-w-[22rem] lg:hidden" />

        {form.withoutFrame ? null : (
          <Choice
            legend="Как е разделено?"
            value={layoutIndex >= 0 ? String(layoutIndex) : manual ? "manual" : null}
            columns="grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] sm:grid-cols-3 xl:grid-cols-4"
            onChange={(v) => {
              if (v === "manual") onChange(toManual(form));
              else onChange(toLayout(form, layouts[Number(v)].panes));
            }}
            options={[
              ...layouts.map((l, i) => ({
                value: String(i),
                title: l.label,
                picture: <LayoutIcon panes={l.panes} sliding={kind === "sliding"} door={kind === "door"} />,
              })),
              {
                value: "manual",
                title: "Друго – ще въведа размерите",
                picture: (
                  <span className="flex h-[38px] items-center text-2xl font-bold text-accent-dark" aria-hidden>
                    + −
                  </span>
                ),
              },
            ]}
          />
        )}
        {issues.layout ? <IssueText issue={issues.layout} standalone /> : null}
        {issues.bigWing ? <IssueText issue={issues.bigWing} /> : null}

        {!manual && openCount > 0 && allowsTilt(form.product) ? (
          <Choice
            legend="Как се отваря?"
            value={form.tilt}
            columns={openCount > 1 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}
            onChange={(tilt) => set({ tilt })}
            options={Array.from({ length: openCount + 1 }, (_, n) => String(n))
              .filter((n) => openCount < 3 || n === "0" || n === "1" || n === String(openCount))
              .map((n) => ({
                value: n,
                title:
                  n === "0"
                    ? "Само настрани"
                    : openCount === 1
                      ? "Настрани и наклонено"
                      : n === String(openCount)
                        ? `И ${openCount === 2 ? "двете" : "всички"} се накланят`
                        : "Само едното се накланя",
                text: n === "0" ? "Едноосово отваряне." : "Двуосово: накланя се навътре за проветряване.",
                price: change({ tilt: n }),
              }))}
          />
        ) : null}

        {!manual && sizes && openCount > 0 ? (
          <div className="rounded-xl bg-slate-50 p-3.5 text-base leading-snug text-slate-700">
            <p>
              Сметнахме {openCount > 1 ? "крилата" : "крилото"} приблизително:{" "}
              <strong className="whitespace-nowrap font-semibold text-slate-900">
                {sizes.wingWidth} × {sizes.wingHeight} мм
              </strong>
              {openCount > 1 ? `, ${openCount} бр. ` : ". "}Това е достатъчно за ориентировъчна цена.
            </p>
            {form.panes.includes("fixed") ? (
              <div className="mt-3 max-w-xs">
                <NumberField
                  label={kind === "door" ? "Ширина на вратата (ако я знаете)" : "Ширина на крилото (ако я знаете)"}
                  value={form.wingWidth}
                  onChange={(wingWidth) => set({ wingWidth })}
                  issue={issues.wingWidth}
                  placeholder={String(sizes.wingWidth)}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {manual ? (
          <ManualSizes form={form} issues={issues} onChange={onChange} setWing={setWing} />
        ) : null}
      </Step>

      <Step n={3} title="Стъкло">
        <GlassChoice
          value={form.glass}
          onChange={(glass) => onChange(withGlass(form, { glass }))}
          priceOf={(glass) => change({ glass })}
        />
        {/* Газ и лента между стъклата има само в стъклопакет. */}
        {hasInsulatingGlass(form) ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Check
              checked={form.argon}
              onChange={(argon) => set({ argon })}
              title="С аргон"
              text="Газ между стъклата, който намалява загубата на топлина."
              price={form.argon ? undefined : change({ argon: true })}
            />
            <Check
              checked={form.pvcSpacer}
              onChange={(pvcSpacer) => set({ pvcSpacer })}
              title="С PVC дистанционер"
              text="Лентата между стъклата е от PVC и пропуска по-малко топлина от алуминиевата."
              price={form.pvcSpacer ? undefined : change({ pvcSpacer: true })}
            />
          </div>
        ) : null}
      </Step>

      <Step n={4} title="Екстри">
        {framed ? (
          <>
            {!manual && openCount === 0 ? (
              <p className="text-base text-slate-600">Комарник може да се добави само към част, която се отваря.</p>
            ) : !manual && !wings.length ? (
              <SelectField label="Комарник" value="" onChange={() => {}} hint="Първо въведете размерите." disabled>
                <option value="">{form.wings[0]?.net.type ? NET_LABELS[form.wings[0].net.type] : "Без комарник"}</option>
              </SelectField>
            ) : (
              wings.map((w, i) => {
                const net = form.wings[i]?.net ?? emptyNet();
                const many = wings.length > 1;
                return (
                  <div key={i} className="space-y-3">
                    <NetFields
                      net={net}
                      types={allowedNets(form.product)}
                      optional
                      label={many ? `Комарник за крило ${i + 1}` : "Комарник"}
                      issue={issues[`net.${i}`]}
                      onChange={(next) => setWing(i, { net: next })}
                    />
                    {net.type && w.count > 1 ? (
                      <div className="max-w-xs">
                        <NumberField
                          label="Брой комарници за едно изделие"
                          value={net.count}
                          placeholder={String(w.count)}
                          unit="бр."
                          onChange={(count) => setWing(i, { net: { ...net, count } })}
                          issue={issues[`net.${i}.count`]}
                          hint={`Най-много ${w.count}, колкото са крилата.`}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
            <SelectField
              label="Вътрешни щори"
              value={form.blinds}
              onChange={(blinds) => set({ blinds: blinds as WindowForm["blinds"] })}
              hint="Монтират се пред стъклото с водачи от корда и не заемат място в стаята."
            >
              <option value="none">Без щори</option>
              <option value="white">Бели щори</option>
              <option value="colored">Цветни щори</option>
            </SelectField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SILL_KEYS.map((key) => (
                <SelectField
                  key={key}
                  label={SILL_LABELS[key]}
                  value={form.sills[key].id}
                  onChange={(id) => setSill(key, id ? { id } : { id, offset: "" })}
                >
                  <option value="">Без</option>
                  {DOGRAMA_PRICES.sills[key].map((s) => (
                    <option key={s.id} value={s.id}>
                      {sillOptionLabel(key, s.id)}
                    </option>
                  ))}
                </SelectField>
              ))}
            </div>
            <p className="text-base leading-snug text-slate-600">
              Дължината им се смята по ширината на рамката. По-дълъг перваз се задава в „Още настройки“.
            </p>
          </>
        ) : (
          <p className="text-base text-slate-600">
            Към крило без рамка няма екстри. Комарници, щори и первази можете да добавите от „Само добавки“.
          </p>
        )}
      </Step>

      <Step n={5} title="Монтаж">
        <Choice
          legend="Искате ли да го монтираме?"
          value={form.install ? "yes" : "no"}
          onChange={(v) => set({ install: v === "yes" })}
          options={[
            { value: "yes", title: "С монтаж", text: "Монтажът е включен в цената.", price: change({ install: true }) },
            { value: "no", title: "Без монтаж", text: "Само изработка.", price: change({ install: false }) },
          ]}
        />
        {form.install ? (
          <>
            <Choice<Demolition>
              legend="Каква е старата дограма?"
              value={form.demolition}
              onChange={(demolition) => set({ demolition })}
              options={(["wood", "pvc", "metal", "none"] as const).map((d) => ({
                value: d,
                title: DEMOLITION_LABELS[d],
                price: change({ demolition: d }),
              }))}
            />
            <Check
              checked={form.disposal}
              onChange={(disposal) => set({ disposal })}
              title="Да извозим старата дограма"
              price={form.disposal ? undefined : change({ disposal: true })}
            />
          </>
        ) : null}
      </Step>

      <details className="group rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-4 text-lg font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-dark sm:px-6 [&::-webkit-details-marker]:hidden">
          <span>
            Още настройки
            <span className="block text-base font-normal text-slate-600">
              Втори вид стъкло, нестандартна форма, адаптори, дължина на первазите и други
            </span>
          </span>
          <svg className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="space-y-6 border-t border-slate-100 p-4 sm:p-6">
          {form.product === "alDoor" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <SelectField
                label="Праг"
                value={form.threshold}
                onChange={(v) => set({ threshold: v as WindowForm["threshold"] })}
                hint={form.threshold === "open" ? "Рамката е отворена отдолу." : "Рамката е затворена отдолу."}
              >
                <option value="open">{THRESHOLD_LABELS.open}</option>
                <option value="closed">{THRESHOLD_LABELS.closed}</option>
              </SelectField>
              <SelectField
                label="Патрон"
                value={form.cylinder}
                onChange={(v) => set({ cylinder: v as WindowForm["cylinder"] })}
                hint={form.cylinder === "wc" ? "Заключва се отвътре със завъртане, без ключ." : undefined}
              >
                <option value="key">{CYLINDER_LABELS.key}</option>
                <option value="wc">{CYLINDER_LABELS.wc}</option>
              </SelectField>
              <SelectField
                label="Перваз (перо)"
                value={form.doorTrim}
                onChange={(v) => set({ doorTrim: v as WindowForm["doorTrim"] })}
                hint="Декоративен профил около вратата."
              >
                <option value="none">{DOOR_TRIM_LABELS.none}</option>
                <option value="28">{DOOR_TRIM_LABELS["28"]}</option>
                <option value="50">{DOOR_TRIM_LABELS["50"]}</option>
              </SelectField>
            </div>
          ) : null}
          {(form.product === "alDoor" || form.product === "alWindow") && form.color === "white" ? (
            <SelectField
              label="Вид каса"
              value={form.frameProfile}
              onChange={(v) => set({ frameProfile: v as WindowForm["frameProfile"] })}
            >
              <option value="high">{FRAME_PROFILE_LABELS.high}</option>
              <option value="low">{FRAME_PROFILE_LABELS.low}</option>
            </SelectField>
          ) : null}

          <Check
            checked={form.twoGlasses}
            onChange={(twoGlasses) => onChange(withGlass(form, { twoGlasses }))}
            title="Два вида стъкло в едно изделие"
            text="Например долу плътен панел, а горе стъклопакет."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_10rem]">
              <GlassSelect label="Второ стъкло" value={form.glass2} onChange={(glass2) => onChange(withGlass(form, { glass2 }))} allowNone />
              <NumberField
                label="Дял на първото"
                value={form.glassPercent}
                onChange={(glassPercent) => set({ glassPercent })}
                issue={issues.glassPercent}
                unit="%"
              />
            </div>
          </Check>

          {framed ? (
            <>
              {isPvcWindow(form.product) ? (
                <div className="max-w-xs">
                  <NumberField
                    label="Шнапер с дръжка"
                    value={form.snappers}
                    onChange={(snappers) => set({ snappers })}
                    issue={issues.snappers}
                    placeholder="0"
                    unit="бр."
                    hint="За балконска врата: държи я затворена, докато сте на терасата."
                  />
                </div>
              ) : null}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <NumberField
                  label="Ъгли, различни от 90°"
                  value={form.angles}
                  onChange={(angles) => set({ angles })}
                  issue={issues.angles}
                  placeholder="0"
                  unit="бр."
                  hint="Общо за рамката, делителите и крилата на едно изделие, например при скосен прозорец."
                />
                {num(form.angles) ? (
                  <NumberField
                    label="Стъкла с неправилна форма"
                    value={form.irregularPanes}
                    onChange={(irregularPanes) => set({ irregularPanes })}
                    issue={issues.irregularPanes}
                    placeholder="1"
                    unit="бр."
                    hint="Колко стъкла не са правоъгълни."
                  />
                ) : null}
              </div>

              {SILL_KEYS.some((key) => form.sills[key].id) ? (
                <fieldset>
                  <legend className="mb-1.5 text-sm font-semibold text-slate-800">Удължаване или скъсяване</legend>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {SILL_KEYS.filter((key) => form.sills[key].id).map((key) => (
                      <NumberField
                        key={key}
                        label={SILL_LABELS[key]}
                        value={form.sills[key].offset}
                        onChange={(offset) => setSill(key, { offset })}
                        issue={issues[`sills.${key}`]}
                        placeholder="0"
                        allowMinus
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-base text-slate-600">
                    Колко милиметра да се добавят към ширината на рамката. С минус се скъсява, например −50.
                  </p>
                </fieldset>
              ) : null}

              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-slate-800">Адаптори за свързване на две рамки</legend>
                <p className="mb-3 text-base text-slate-600">
                  Нужни са, когато рамките се срещат под ъгъл, например на ъглова тераса. Оставете празно, ако нямате такава.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(["straight", "free"] as const).map((key) => (
                    <div key={key} className={FIELD_GRID}>
                      <NumberField
                        label={key === "straight" ? "За прав ъгъл" : "За друг ъгъл"}
                        value={form.adapters[key].length}
                        onChange={(length) =>
                          set({ adapters: { ...form.adapters, [key]: { ...form.adapters[key], length } } })
                        }
                        issue={issues[`adapters.${key}`]}
                        placeholder="дължина"
                      />
                      <NumberField
                        label="Брой"
                        value={form.adapters[key].count}
                        onChange={(count) =>
                          set({ adapters: { ...form.adapters, [key]: { ...form.adapters[key], count } } })
                        }
                        issue={issues[`adapters.${key}.count`]}
                        unit="бр."
                        placeholder="1"
                        disabled={!num(form.adapters[key].length)}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
            </>
          ) : null}

          <Check
            checked={form.withoutFrame}
            onChange={(withoutFrame) =>
              onChange(withoutFrame ? toWithoutFrame(form) : { ...form, withoutFrame: false })
            }
            title="Само крило, без рамка"
            text="Когато рамката остава и сменяте само крилото."
          />
          <TextField
            label="Бележка към това изделие"
            value={form.notes}
            onChange={(notes) => set({ notes })}
            placeholder="Например: кухня, 3-ти етаж"
            multiline
          />
        </div>
      </details>
    </div>
  );
}

function ManualSizes({
  form,
  issues,
  onChange,
  setWing,
}: {
  form: WindowForm;
  issues: Issues;
  onChange: (form: WindowForm) => void;
  setWing: (i: number, patch: Partial<WingForm>) => void;
}) {
  const setDivider = (i: number, patch: Partial<{ length: string; count: string }>) =>
    onChange({ ...form, dividers: form.dividers.map((d, n) => (n === i ? { ...d, ...patch } : d)) });
  const tilt = allowsTilt(form.product);
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-base font-semibold text-slate-800">
          Крила, които се отварят
          <span className="block font-normal text-slate-600">
            Рисунката е за ориентир: показва крилата, но не и точното им място и делителите.
          </span>
        </p>
        {form.wings.map((w, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-base font-semibold text-slate-700">Крило {i + 1}</p>
              <button
                type="button"
                className={TEXT_BUTTON}
                onClick={() => onChange({ ...form, wings: form.wings.filter((_, n) => n !== i) })}
                aria-label={`Махни крило ${i + 1}`}
              >
                Махни
              </button>
            </div>
            <div className={FIELD_GRID}>
              <NumberField label="Ширина" value={w.width} onChange={(width) => setWing(i, { width })} issue={issues[`wings.${i}.width`]} />
              <NumberField label="Височина" value={w.height} onChange={(height) => setWing(i, { height })} issue={issues[`wings.${i}.height`]} />
              <NumberField label="Брой" value={w.count} onChange={(count) => setWing(i, { count })} issue={issues[`wings.${i}.count`]} unit="бр." />
              {tilt ? (
                <NumberField label="Двуосови" value={w.tilt} onChange={(t) => setWing(i, { tilt: t })} issue={issues[`wings.${i}.tilt`]} unit="бр." />
              ) : null}
            </div>
          </div>
        ))}
        {form.wings.length < MAX_WING_KINDS ? (
          <button type="button" className={SECONDARY_BUTTON} onClick={() => onChange({ ...form, wings: [...form.wings, emptyWing()] })}>
            + {form.wings.length ? "Крило с друг размер" : "Добави крило"}
          </button>
        ) : null}
      </div>
      <div className="space-y-3">
        <p className="text-base font-semibold text-slate-800">
          Делители
          <span className="block font-normal text-slate-600">Профилите, които разделят рамката на части.</span>
        </p>
        {form.dividers.map((d, i) => (
          <div key={i} className="flex flex-wrap items-start gap-3">
            <div className="min-w-32 flex-1">
              <NumberField label={`Дължина на делител ${i + 1}`} value={d.length} onChange={(length) => setDivider(i, { length })} issue={issues[`dividers.${i}.length`]} />
            </div>
            <div className="w-26">
              <NumberField label="Брой" value={d.count} onChange={(count) => setDivider(i, { count })} issue={issues[`dividers.${i}.count`]} unit="бр." />
            </div>
            <button
              type="button"
              className={`${TEXT_BUTTON} mt-7`}
              onClick={() => onChange({ ...form, dividers: form.dividers.filter((_, n) => n !== i) })}
              aria-label={`Махни делител ${i + 1}`}
            >
              Махни
            </button>
          </div>
        ))}
        {form.dividers.length < MAX_DIVIDER_KINDS ? (
          <button
            type="button"
            className={SECONDARY_BUTTON}
            onClick={() => onChange({ ...form, dividers: [...form.dividers, { length: "", count: "1" }] })}
          >
            + Делител
          </button>
        ) : null}
      </div>
    </div>
  );
}
