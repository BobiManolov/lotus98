"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getConsentServerSnapshot,
  getConsentSnapshot,
  parseConsent,
  subscribeToConsent,
} from "@/lib/cookieConsent";

/** Празен абонамент — стойността никога не се променя след хидратация. */
const emptySubscribe = () => () => {};

/**
 * false при сървърния рендер и при хидратацията, true след това.
 * Позволява да различим „още не знаем избора“ от „няма съгласие“.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/**
 * Текущото съгласие, прочетено от localStorage.
 * Използва useSyncExternalStore, за да е коректно при SSR и да се
 * обновява веднага при промяна (включително от друг таб).
 */
export function useConsent() {
  const raw = useSyncExternalStore(
    subscribeToConsent,
    getConsentSnapshot,
    getConsentServerSnapshot,
  );
  const hydrated = useIsHydrated();
  const consent = useMemo(() => parseConsent(raw), [raw]);

  return {
    consent,
    hydrated,
    hasDecision: consent !== null,
    analytics: consent?.analytics ?? false,
    marketing: consent?.marketing ?? false,
    maps: consent?.maps ?? false,
  };
}
