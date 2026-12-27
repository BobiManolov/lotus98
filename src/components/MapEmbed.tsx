"use client";

import { reopenConsentBanner } from "@/lib/cookieConsent";
import { useConsent } from "@/components/useConsent";

/**
 * Вградена Google карта, която се зарежда САМО при дадено съгласие
 * за картите на Google. Без съгласие не се прави заявка към Google.
 */
export function MapEmbed({ query, label }: { query: string; label: string }) {
  const { maps, hydrated } = useConsent();
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

  const shellClass =
    "flex h-full min-h-64 flex-col overflow-hidden rounded-2xl border border-slate-200 shadow-sm lg:min-h-0";

  // Преди хидратация не знаем избора — показваме неутрален контейнер,
  // за да няма проблясък и несъответствие при хидратация.
  if (!hydrated) {
    return <div className={`${shellClass} bg-slate-100`} aria-hidden />;
  }

  if (!maps) {
    return (
      <div className={`${shellClass} items-center justify-center bg-slate-50 px-3 py-6 sm:px-5 text-center`}>
        <p className="text-sm font-semibold text-brand-900">Вижте ни на картата</p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
          За да я покажем, е нужно Вашето съгласие за карти на Google.
        </p>
        <button
          type="button"
          onClick={() => reopenConsentBanner("maps")}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Покажи картата
        </button>
      </div>
    );
  }

  return (
    <div className={shellClass}>
      <iframe
        title={label}
        src={src}
        className="h-full min-h-64 w-full flex-1 border-0 grayscale-[20%] lg:min-h-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
