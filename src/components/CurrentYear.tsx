"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Страниците се генерират при качване, затова годината от сървъра би останала стара.
 * Първо показваме годината от генерирането, а в браузъра — текущата.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => buildYear,
  );
}
