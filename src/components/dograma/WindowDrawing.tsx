import { useId } from "react";
import type { WindowForm } from "@/lib/dogramaForm";
import { effectiveWings, isManual, layoutSizes, num, type Pane } from "@/lib/dogramaForm";
import { GLASS_NONE, GLASS_PANEL, GLASS_PANEL_MIRROR, isDoor, isSliding } from "@/lib/dogramaCalc";

/** Една част от прозореца в милиметри, спрямо горния ляв ъгъл на рамката. */
type Part = { x: number; y: number; w: number; h: number; kind: Pane; tilt: boolean; net: boolean };

function parts(form: WindowForm, W: number, H: number): Part[] {
  const wings = effectiveWings(form).filter((w) => w.width && w.height && w.count);
  if (!isManual(form)) {
    const s = layoutSizes(form);
    if (!s) return [];
    let x = form.product === "alSlidingSingle" ? 0 : 38;
    let opened = 0;
    const tilt = wings[0]?.tilt ?? 0;
    const nets = wings[0]?.net.type ? (wings[0].net.count.trim() ? num(wings[0].net.count) : wings[0].count) : 0;
    return form.panes.map((kind, i) => {
      const w = Math.max(20, s.paneWidths[i]);
      const part: Part = {
        x,
        y: form.product === "alSlidingSingle" ? 0 : 38,
        w,
        h: Math.max(20, s.paneHeight),
        kind,
        tilt: kind === "open" && opened < tilt,
        net: kind === "open" && opened < nets,
      };
      if (kind === "open") opened++;
      const joined = isSliding(form.product) || (isDoor(form.product) && kind === "open" && form.panes[i + 1] === "open");
      x += w + (joined ? 0 : 40);
      return part;
    });
  }
  // Въведени на ръка: редим крилата отляво надясно, после на нов ред. Само за ориентир.
  const result: Part[] = [];
  let x = 38;
  let y = 38;
  let rowHeight = 0;
  for (const wing of wings) {
    for (let n = 0; n < Math.min(wing.count, 8); n++) {
      if (x + wing.width > W + 1 && x > 38) {
        x = 38;
        y += rowHeight + 40;
        rowHeight = 0;
      }
      if (y + wing.height > H + 40) break;
      const nets = wing.net.type ? (wing.net.count.trim() ? num(wing.net.count) : wing.count) : 0;
      result.push({
        x,
        y,
        w: Math.min(wing.width, W - x),
        h: Math.min(wing.height, H - y),
        kind: "open",
        tilt: n < wing.tilt,
        net: n < nets,
      });
      x += wing.width + 40;
      rowHeight = Math.max(rowHeight, wing.height);
    }
  }
  return result;
}

const LINE = "#64748b";
const LABEL = "#475569";

/** Схема на прозореца, която следва размерите, разделянето, цвета и екстрите. */
export function WindowDrawing({ form, className }: { form: WindowForm; className?: string }) {
  const uid = useId();
  const framed = !form.withoutFrame;
  const wings = effectiveWings(form).filter((w) => w.width && w.height && w.count);
  const total = wings.reduce((sum, w) => sum + (w.width + 40) * w.count, 0);
  const width = framed ? num(form.width) : total;
  const height = framed ? num(form.height) : Math.max(0, ...wings.map((w) => w.height));
  const known = width >= 200 && height >= 200;
  // Без размери рисуваме примерен прозорец с избраното разделяне.
  const W = known ? width : 1400;
  const H = known ? height : isDoor(form.product) ? 2100 : 1300;
  const shown = parts(known ? form : { ...form, manual: false, withoutFrame: false, width: String(W), height: String(H), wingWidth: "" }, W, H);

  const colored = form.color === "colored";
  const frameFill = colored ? "#8b5e3c" : "#ffffff";
  const wingFill = colored ? "#9a6b46" : "#f8fafc";
  const stroke = colored ? "#5b3a22" : LINE;
  const panel = form.glass === GLASS_PANEL || form.glass === GLASS_PANEL_MIRROR;
  const glassFill = panel ? (colored ? "#a97b55" : "#eef1f4") : form.glass === GLASS_NONE ? "#ffffff" : "#cfe8f5";

  // Поле за рисунката и място за надписите.
  const scale = Math.min(280 / W, 230 / H);
  const w = W * scale;
  const h = H * scale;
  const left = 52 + (280 - w) / 2;
  const top = 30 + (230 - h) / 2;
  const px = (v: number) => v * scale;
  const rim = Math.max(4, px(38));
  const sash = Math.max(3, px(50));
  const sliding = isSliding(form.product);

  const opening = shown.filter((p) => p.kind === "open").length;
  const description = [
    known ? `Схема: ${Math.round(width)} на ${Math.round(height)} милиметра` : "Примерна схема",
    `${shown.length || 1} ${shown.length > 1 ? "части" : "част"}`,
    opening ? `отварящи се: ${opening}` : "не се отваря",
  ].join(", ");

  return (
    <svg viewBox="0 0 370 300" className={className} role="img" aria-label={description}>
      <defs>
        <pattern id={`${uid}net`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0H5M0 0V5" stroke="#334155" strokeWidth="0.6" opacity="0.55" />
        </pattern>
        <pattern id={`${uid}blinds`} width="8" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3H8" stroke="#64748b" strokeWidth="1.4" opacity="0.6" />
        </pattern>
      </defs>

      {form.sills.canopy.id && framed ? (
        <rect x={left - 7} y={top - 7} width={w + 14} height={5} rx={1} fill="#94a3b8" stroke={LINE} strokeWidth={0.8} />
      ) : null}

      <g transform={`translate(${left} ${top})`}>
        {framed || !known ? (
          <>
            <rect width={w} height={h} rx={2} fill={frameFill} stroke={stroke} strokeWidth={1.8} />
            <rect x={rim} y={rim} width={Math.max(1, w - 2 * rim)} height={Math.max(1, h - 2 * rim)} fill={sliding && form.product === "alSlidingSingle" ? "#ffffff" : glassFill} stroke={stroke} strokeWidth={0.9} />
          </>
        ) : null}

        {shown.map((p, i) => {
          const x = px(p.x);
          const y = px(p.y);
          const pw = Math.max(6, px(p.w));
          const ph = Math.max(6, px(p.h));
          const next = shown[i + 1];
          // Дръжката е към средата на прозореца.
          const handleRight = shown.length === 1 || p.x + p.w / 2 <= W / 2 + 1;
          const hx = handleRight ? x + pw - sash / 2 : x + sash / 2;
          const inner = { x: x + sash, y: y + sash, w: Math.max(2, pw - 2 * sash), h: Math.max(2, ph - 2 * sash) };
          const handleX = handleRight ? inner.x + inner.w : inner.x;
          const hingeX = handleRight ? inner.x : inner.x + inner.w;
          return (
            <g key={i}>
              {p.kind === "open" ? (
                <>
                  <rect x={x} y={y} width={pw} height={ph} fill={wingFill} stroke={stroke} strokeWidth={1.3} />
                  <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill={glassFill} stroke={stroke} strokeWidth={0.8} />
                  {form.product === "alDoor" && form.threshold === "open" ? (
                    <rect x={inner.x} y={y + ph - sash * 1.6} width={inner.w} height={sash * 1.6} fill={wingFill} stroke={stroke} strokeWidth={0.8} />
                  ) : null}
                </>
              ) : (
                <rect x={x} y={y} width={pw} height={ph} fill={glassFill} stroke={stroke} strokeWidth={0.9} />
              )}
              {form.blinds !== "none" ? (
                <rect x={p.kind === "open" ? inner.x : x} y={p.kind === "open" ? inner.y : y} width={p.kind === "open" ? inner.w : pw} height={p.kind === "open" ? inner.h : ph} fill={`url(#${uid}blinds)`} />
              ) : null}
              {p.net ? <rect x={inner.x} y={inner.y} width={inner.w} height={inner.h} fill={`url(#${uid}net)`} /> : null}

              {p.kind === "open" && !sliding ? (
                <g fill="none" stroke="#0a6d8a" strokeWidth={1.3} strokeDasharray="5 3">
                  <path d={`M${hingeX} ${inner.y}L${handleX} ${inner.y + inner.h / 2}L${hingeX} ${inner.y + inner.h}`} />
                  {p.tilt ? <path d={`M${inner.x} ${inner.y + inner.h}L${inner.x + inner.w / 2} ${inner.y}L${inner.x + inner.w} ${inner.y + inner.h}`} /> : null}
                </g>
              ) : null}
              {p.kind === "open" && sliding ? (
                <path
                  d={(() => {
                    const cx = x + pw / 2;
                    const cy = y + ph / 2;
                    const d = Math.min(16, pw / 3) * (handleRight ? 1 : -1);
                    return `M${cx - d} ${cy}H${cx + d}M${cx + d - d * 0.45} ${cy - 5}L${cx + d} ${cy}L${cx + d - d * 0.45} ${cy + 5}`;
                  })()}
                  fill="none"
                  stroke="#0a6d8a"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              {p.kind === "open" && !sliding ? (
                <rect x={hx - 1.4} y={y + ph / 2 - 6} width={2.8} height={12} rx={1.4} fill={colored ? "#f8fafc" : "#334155"} />
              ) : null}
              {!isManual(form) && next && !sliding && next.x > p.x + p.w + 1 ? (
                <rect x={x + pw} y={y} width={Math.max(2, px(next.x - p.x - p.w))} height={ph} fill={frameFill} stroke={stroke} strokeWidth={0.8} />
              ) : null}
            </g>
          );
        })}
      </g>

      {(form.sills.external.id || form.sills.internal.id) && framed ? (
        <rect x={left - 7} y={top + h + 2} width={w + 14} height={5} rx={1} fill="#94a3b8" stroke={LINE} strokeWidth={0.8} />
      ) : null}

      {known ? (
        <g fill={LABEL} fontSize="13" fontWeight="600" textAnchor="middle">
          <path d={`M${left} ${top + h + 13}v8M${left + w} ${top + h + 13}v8M${left} ${top + h + 17}H${left + w}`} stroke="#94a3b8" fill="none" />
          <text x={left + w / 2} y={Math.min(297, top + h + 32)}>
            {Math.round(width)} мм
          </text>
          <path d={`M${left - 20} ${top}h8M${left - 20} ${top + h}h8M${left - 16} ${top}V${top + h}`} stroke="#94a3b8" fill="none" />
          <text transform={`translate(${left - 25} ${top + h / 2}) rotate(-90)`}>{Math.round(height)} мм</text>
        </g>
      ) : null}
    </svg>
  );
}

/** Малка картинка за избора на разделяне. */
export function LayoutIcon({ panes, sliding, door }: { panes: Pane[]; sliding: boolean; door: boolean }) {
  const W = door ? 26 + (panes.length - 1) * 22 : Math.max(38, panes.length * 20);
  const H = door ? 50 : 38;
  const pane = (W - 6) / panes.length;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden className="shrink-0">
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={1.5} fill="#fff" stroke="#475569" strokeWidth={1.6} />
      {panes.map((p, i) => {
        const x = 3 + i * pane;
        const right = panes.length === 1 || i < panes.length / 2;
        return (
          <g key={i}>
            <rect x={x + 0.8} y={4} width={pane - 1.6} height={H - 8} fill="#cfe8f5" stroke="#94a3b8" strokeWidth={0.9} />
            {p === "open" && !sliding ? (
              <path
                d={right ? `M${x + 2} 5L${x + pane - 2} ${H / 2}L${x + 2} ${H - 5}` : `M${x + pane - 2} 5L${x + 2} ${H / 2}L${x + pane - 2} ${H - 5}`}
                fill="none"
                stroke="#0a6d8a"
                strokeWidth={1.4}
              />
            ) : null}
            {p === "open" && sliding ? (
              <path
                d={right ? `M${x + 4} ${H / 2}H${x + pane - 4}m-3.5 -3l3.5 3l-3.5 3` : `M${x + pane - 4} ${H / 2}H${x + 4}m3.5 -3l-3.5 3l3.5 3`}
                fill="none"
                stroke="#0a6d8a"
                strokeWidth={1.4}
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
