import Link from "next/link";
import { InnerPageHero } from "@/components/InnerPageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { LEGAL_GUARANTEE, LEGAL_ROUTES } from "@/content/legal";
import { WARRANTY } from "@/content/site";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/dopalnitelna-garantsiya");

const { period, deadline, formUrl } = WARRANTY.extra;

const STEPS = [
  {
    title: "Попълнете формуляра",
    text: `Направете го ${deadline}. Пригответе договора си – ще Ви трябват името и датата в него.`,
  },
  {
    title: "Намерете копието от отговорите си",
    text: "Ще го получите на имейла, който сте написали във формуляра. Ако не го виждате, проверете и в папка „Спам“.",
  },
  {
    title: "Запазете копието",
    text: "Пазете го заедно с договора.",
  },
] as const;

const LINK_CLASS = "font-semibold text-accent-dark underline hover:text-brand-800";

export default function ExtraWarrantyPage() {
  return (
    <>
      <InnerPageHero
        title="Допълнителна гаранция"
        subtitle={`Кажете ни как сме се справили и получавате още ${period} гаранция.`}
      />

      <section className="bg-[var(--background)] py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm ring-1 ring-slate-900/[0.03] sm:p-8 lg:p-10">
            <SectionHeading align="start" titleClassName="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {`Как да получите още ${period}`}
            </SectionHeading>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{WARRANTY.commercial}</p>

            <ol className="mt-8 space-y-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-900 text-sm font-semibold text-white"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-snug text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-base leading-relaxed text-slate-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-brand-800 px-8 py-3.5 text-center text-base font-semibold text-white transition hover:bg-brand-700 sm:w-auto"
            >
              Отворете формуляра
            </a>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Отваря се в нов раздел и се попълва в Google Forms. Какви данни получаваме, пише в{" "}
              <Link href={LEGAL_ROUTES.privacy} className={LINK_CLASS}>
                „Политика за поверителност“
              </Link>
              .
            </p>

            <div className="mt-8 rounded-2xl border border-accent/25 bg-accent/5 p-5 text-base leading-relaxed text-slate-700">
              <p>
                <strong className="font-semibold text-slate-900">Правата Ви по закон се запазват.</strong>{" "}
                Имате ги и без формуляра. Вижте{" "}
                <Link href={LEGAL_GUARANTEE.href} className={LINK_CLASS}>
                  как се подава рекламация
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
