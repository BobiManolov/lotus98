import { CONTACTS, SITE } from "@/content/site";
import { BIG_WING_NOTE } from "@/content/dogramaLimits";
import { euro, FAR_NOTE, type OfferDoc } from "@/lib/dogramaOffer";

/** Офертата за печат. На екрана не се вижда; при печат globals.css скрива всичко останало. */
export function OfferPrint({ doc }: { doc: OfferDoc }) {
  const { officeLozenets: office, production } = CONTACTS;
  return (
    <div data-print-only className="hidden bg-white text-[10.5pt] leading-snug text-black print:block">
      <div className="flex items-start justify-between gap-8 border-b-2 border-black pb-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- при печат трябва готово изображение, без отложено зареждане */}
          <img src="/images/logo/logo-offer.png" alt={SITE.name} width={190} height={49} />
          <p className="mt-2 text-[8.5pt]">
            {office.addressLines.join(", ")}
            <br />
            {production.addressLines.join(", ")}
            <br />
            {[...office.phones, ...production.phones].join(" · ")} · {office.email}
          </p>
        </div>
        <div className="max-w-[60%] shrink-0 text-right">
          <p className="whitespace-nowrap text-[15pt] font-bold">{doc.title}</p>
          <p>
            № {doc.number} · {doc.date}
          </p>
          {doc.client.map((c) => (
            <p key={c.label} className="wrap-anywhere">
              {c.label}: {c.value}
            </p>
          ))}
        </div>
      </div>

      <table className="mt-4 w-full border-collapse">
        <thead>
          <tr className="border-b border-black text-left text-[9pt]">
            <th className="py-1.5 pr-3 font-bold">Изделие</th>
            <th className="w-[24mm] py-1.5 pl-2 text-right font-bold">При 50% аванс</th>
            <th className="w-[26mm] py-1.5 pl-2 text-right font-bold">При 100% аванс</th>
          </tr>
        </thead>
        <tbody>
          {doc.items.map((item, i) => (
            <tr key={item.id} className="break-inside-avoid border-b border-slate-400 align-top">
              <td className="py-2 pr-3">
                <p className="font-bold">
                  {i + 1}. {item.title}
                </p>
                {item.lines.map((l) => (
                  <p key={l} className={`wrap-anywhere text-[9.5pt] ${l === BIG_WING_NOTE ? "font-bold" : ""}`}>
                    {l}
                  </p>
                ))}
                {item.parts ? <p className="mt-0.5 text-[8.5pt] text-slate-700">При 100% аванс: {item.parts}</p> : null}
              </td>
              <td className="py-2 pl-2 text-right tabular-nums">{euro(item.price50)}</td>
              <td className="py-2 pl-2 text-right font-bold tabular-nums">{euro(item.price100)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 ml-auto w-[105mm] break-inside-avoid">
        {doc.area ? (
          <p className="flex justify-between gap-4 py-0.5">
            <span>Обща площ на дограмата</span>
            <span>{doc.area}</span>
          </p>
        ) : null}
        <p className="flex justify-between gap-4 py-0.5">
          <span className="wrap-anywhere">{doc.transport.label}</span>
          <span className="shrink-0">{doc.transport.value}</span>
        </p>
        {doc.total ? (
          <>
            <p className="flex justify-between gap-4 border-t border-slate-400 py-1">
              <span>Общо при 50% аванс</span>
              <span className="shrink-0 font-bold">{euro(doc.total.price50)}</span>
            </p>
            <p className="flex items-baseline justify-between gap-4 border-y-2 border-black py-1.5 text-[13pt] font-bold">
              <span>Общо при 100% аванс</span>
              <span className="shrink-0">{euro(doc.total.price100)}</span>
            </p>
          </>
        ) : (
          <p className="border-y-2 border-black py-1.5 text-[11pt] font-bold">{FAR_NOTE}</p>
        )}
      </div>

      <div className="mt-5 space-y-1 text-[8.5pt]">
        {doc.conditions.map((c) => (
          <p key={c.title} className="break-inside-avoid">
            <strong>{c.title}:</strong> {c.text}
          </p>
        ))}
      </div>
    </div>
  );
}
