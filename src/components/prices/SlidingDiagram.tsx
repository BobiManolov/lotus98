/**
 * Схема на плъзгаща дограма в пропорциите на размера от картата.
 * При една релса размерът е на отвора (и на крилото), а релсата е двойно по-широка: крилото се прибира пред стената.
 */
type Variant = "single" | "double" | "four";

const BOX = { x: 34, y: 22, w: 200, h: 112 };
const WING_COUNT: Record<Variant, number> = { single: 1, double: 2, four: 4 };
const LINE = "#676767";
const PASSIVE = "url(#sliding-passive-pane)";
const ACTIVE = "url(#sliding-active-pane)";
const MOVING =
  "will-change-transform transition-[transform,filter] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none [filter:drop-shadow(0_0.6px_0.8px_rgba(15,23,42,0.10))] group-hover:[filter:drop-shadow(0_2px_2px_rgba(15,23,42,0.18))]";

/** Стрелка с връх надясно (dir = 1) или наляво (dir = -1). */
function Arrow({ cx, cy, length, dir }: { cx: number; cy: number; length: number; dir: 1 | -1 }) {
  const tip = cx + (length / 2) * dir;
  const back = tip - 5 * dir;
  return (
    <path
      d={`M${cx - (length / 2) * dir} ${cy}H${tip}M${back} ${cy - 5}L${tip} ${cy}L${back} ${cy + 5}`}
      fill="none"
      stroke="#3d3d3d"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function SlidingDiagram({ variant, widthMm, heightMm }: { variant: Variant; widthMm: number; heightMm: number }) {
  const single = variant === "single";
  const drawnWidthMm = single ? widthMm * 2 : widthMm;
  const scale = Math.min(BOX.w / drawnWidthMm, BOX.h / heightMm);
  const w = drawnWidthMm * scale;
  const h = heightMm * scale;
  const x = BOX.x + (BOX.w - w) / 2;
  const y = BOX.y + (BOX.h - h) / 2;
  const cy = y + h / 2;
  const bottom = y + h;
  const opening = widthMm * scale;
  const frame = 5;

  const count = WING_COUNT[variant];
  const paneW = (w - 2 * frame) / count;
  const paneX = (i: number) => x + frame + i * paneW;
  const pane = (i: number, active: boolean) => (
    <rect x={paneX(i)} y={y + frame} width={paneW} height={h - 2 * frame} fill={active ? ACTIVE : PASSIVE} stroke={LINE} strokeWidth="0.95" />
  );
  const arrowLength = Math.min(20, paneW * 0.55);

  return (
    <svg viewBox="0 0 268 176" className="mx-auto block h-[150px] w-auto max-w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="sliding-active-pane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#edf7fd" />
          <stop offset="100%" stopColor="#cee4f2" />
        </linearGradient>
        <linearGradient id="sliding-passive-pane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8f3fb" />
          <stop offset="100%" stopColor="#c6deed" />
        </linearGradient>
      </defs>

      {single ? (
        <>
          {/* Стената, пред която се прибира крилото, и отворът зад него. */}
          <rect x={x + opening} y={y} width={opening} height={h} fill="#f1f5f9" />
          <rect x={x} y={y} width={opening} height={h} fill="#ffffff" stroke="#0a6d8a" strokeWidth="1.4" strokeDasharray="4 3" />
          <g className={`${MOVING} group-hover:translate-x-[12px]`}>
            <rect x={x + 3} y={y + 5} width={opening - 6} height={h - 10} fill={ACTIVE} stroke={LINE} strokeWidth="0.95" />
            <Arrow cx={x + opening / 2} cy={cy} length={Math.min(20, opening * 0.55)} dir={1} />
          </g>
          {/* Релсата е по цялата ширина, горе и долу. */}
          <rect x={x} y={y - 3} width={w} height={5} fill="#94a3b8" stroke="#4b4b4b" strokeWidth="0.9" />
          <rect x={x} y={bottom - 2} width={w} height={5} fill="#94a3b8" stroke="#4b4b4b" strokeWidth="0.9" />
        </>
      ) : (
        <>
          <rect x={x} y={y} width={w} height={h} fill="#ffffff" stroke="#4b4b4b" strokeWidth="1.25" />
          {variant === "double" ? (
            <>
              <g className={`${MOVING} group-hover:-translate-x-[6px]`}>
                {pane(0, false)}
                <Arrow cx={paneX(0) + paneW / 2} cy={cy} length={arrowLength} dir={-1} />
              </g>
              <g className={`${MOVING} group-hover:translate-x-[6px]`}>
                {pane(1, true)}
                <Arrow cx={paneX(1) + paneW / 2} cy={cy} length={arrowLength} dir={1} />
              </g>
            </>
          ) : (
            [0, 2].map((left) => (
              <g key={left} className={`${MOVING} ${left ? "group-hover:translate-x-[6px]" : "group-hover:-translate-x-[6px]"}`}>
                {pane(left, false)}
                {pane(left + 1, true)}
                <Arrow cx={paneX(left) + paneW * 0.72} cy={cy} length={arrowLength * 0.6} dir={-1} />
                <Arrow cx={paneX(left + 1) + paneW * 0.28} cy={cy} length={arrowLength * 0.6} dir={1} />
              </g>
            ))
          )}
        </>
      )}

      <g stroke="#374151" strokeWidth="1.2" fill="none">
        <path d={`M${x} ${bottom + 12}H${x + opening}M${x} ${bottom + 7}v10M${x + opening} ${bottom + 7}v10`} />
        <path d={`M${x - 10} ${y}V${bottom}M${x - 15} ${y}h10M${x - 15} ${bottom}h10`} />
        {single ? <path d={`M${x} ${y - 10}H${x + w}M${x} ${y - 14}v8M${x + w} ${y - 14}v8`} /> : null}
      </g>
      <g fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="13" fontWeight="700" fill="#111827" textAnchor="middle">
        <text x={x + opening / 2} y={bottom + 32}>
          {single ? `отвор ${widthMm}` : widthMm}
        </text>
        {single ? (
          <text x={x + w / 2} y={y - 17}>
            релса {widthMm * 2}
          </text>
        ) : null}
        <text transform={`translate(${x - 21} ${cy}) rotate(-90)`} dominantBaseline="middle">
          {heightMm}
        </text>
      </g>
    </svg>
  );
}
