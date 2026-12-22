import type { ReactNode } from "react";
import { InnerPageHero } from "@/components/InnerPageHero";

/** Обща обвивка за правните страници — еднакъв layout и типография. */
export function LegalPageLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <>
      <InnerPageHero title={title} subtitle={subtitle} />
      <section className="bg-[var(--background)] py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-8 lg:p-10">
            <div className="legal-content text-[15px] leading-relaxed text-slate-700 sm:text-base">
              {children}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** Заглавие на номерирана секция. */
export function LegalHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mt-10 text-xl font-bold tracking-tight text-brand-900 first:mt-0 sm:text-2xl">
      {children}
    </h2>
  );
}

/** Подзаглавие (напр. 2.1, 7.3). */
export function LegalSubheading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
      {children}
    </h3>
  );
}

export function LegalParagraph({ children }: { children: ReactNode }) {
  return <p className="mt-4">{children}</p>;
}
