import type { ColorSwatch } from "@/content/colors";

/** Квадратчета с наличните цветове и имената им. */
export function ColorSwatches({ colors, large = false, className = "" }: { colors: readonly ColorSwatch[]; large?: boolean; className?: string }) {
  return (
    <div className={`flex flex-wrap justify-start gap-y-4 ${large ? "gap-x-1" : "gap-x-4 sm:gap-x-5"} ${className}`}>
      {colors.map((color) => (
        <div key={color.label} className={`group flex flex-col items-center gap-2.5 text-center [overflow-wrap:normal] ${large ? "w-[104px]" : "w-[108px]"}`}>
          <div
            className={`rounded-[12px] border border-slate-200/90 ring-1 ring-slate-900/[0.05] transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.02] ${
              large
                ? "h-[62px] w-[62px] shadow-[0_4px_14px_rgba(15,23,42,0.08)] group-hover:shadow-[0_10px_20px_rgba(15,23,42,0.12)]"
                : "h-[56px] w-[56px] shadow-[0_3px_10px_rgba(15,23,42,0.10)] group-hover:shadow-[0_8px_16px_rgba(15,23,42,0.14)]"
            }`}
            style={{ backgroundColor: color.hex }}
            aria-hidden
          />
          <span className="text-base font-semibold leading-tight text-slate-800">{color.label}</span>
        </div>
      ))}
    </div>
  );
}
