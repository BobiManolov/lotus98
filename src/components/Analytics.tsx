"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/components/useConsent";
import { applyConsent, numberFromHref, oncePerVisit, trackEvent } from "@/lib/analytics";
import { CONTACT_FORM_SUBMIT_EVENT, type ContactFormSubmitDetail } from "@/lib/contactForm";

/** Колко време „Контакти“ трябва да е отворена на компютър, за да се брои (както в стария сайт). */
const CONTACTS_VIEW_MS = 30_000;
const MOBILE = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

/** Зарежда Google според съгласието и праща събитията. Не показва нищо на екрана. */
export function Analytics() {
  const pathname = usePathname();
  const { hasDecision, analytics, marketing } = useConsent();
  const contactsTimer = useRef<number | undefined>(undefined);

  // Стои преди другите ефекти, за да е зареден Analytics, когато те тръгнат.
  useEffect(() => {
    if (hasDecision) applyConsent({ analytics, marketing });
  }, [hasDecision, analytics, marketing]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const href = e.target instanceof Element ? e.target.closest("a")?.getAttribute("href") : null;
      if (href?.startsWith("tel:")) trackEvent("click_to_call", { phone_number: numberFromHref(href) });
      else if (href?.startsWith("viber:")) trackEvent("click_to_viber", { viber_number: numberFromHref(href) });
    }
    function onFormSubmit(e: Event) {
      const { source } = (e as CustomEvent<ContactFormSubmitDetail>).detail;
      trackEvent("contact_form_submit", { form_source: source });
      // Изпратено запитване е повече от преглед на „Контакти“, затова прегледът вече не се брои.
      window.clearTimeout(contactsTimer.current);
      oncePerVisit(() => {});
    }
    document.addEventListener("click", onClick, true);
    window.addEventListener(CONTACT_FORM_SUBMIT_EVENT, onFormSubmit);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(CONTACT_FORM_SUBMIT_EVENT, onFormSubmit);
    };
  }, []);

  useEffect(() => {
    if (!analytics || pathname !== "/kontakti" || MOBILE.test(navigator.userAgent)) return;
    contactsTimer.current = window.setTimeout(() => oncePerVisit(() => trackEvent("contacts_view_desktop")), CONTACTS_VIEW_MS);
    return () => window.clearTimeout(contactsTimer.current);
  }, [analytics, pathname]);

  return null;
}
