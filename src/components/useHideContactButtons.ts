"use client";

import { useEffect, type RefObject } from "react";

/**
 * Докато калкулаторът е на екрана, плаващите бутони за телефон и Viber се скриват (правилото е в
 * globals.css), за да не закриват цена, поле или бутон. На широк екран имат място встрани и остават.
 */
export function useHideContactButtons(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const attribute = "data-calculator-visible";
    const observer = new IntersectionObserver(([entry]) => document.body.toggleAttribute(attribute, entry.isIntersecting));
    observer.observe(element);
    return () => {
      observer.disconnect();
      document.body.removeAttribute(attribute);
    };
  }, [ref]);
}
