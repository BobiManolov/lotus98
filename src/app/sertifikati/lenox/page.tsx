import { SectionHeading, sectionAfterHeadingSpacing } from "@/components/SectionHeading";
import type { SupplierCertificateItem } from "@/components/SupplierCertificateGallery";
import { SupplierCertificateGallery } from "@/components/SupplierCertificateGallery";
import { staticPageMetadata } from "@/lib/seo";

const INTRO =
  "Тук е декларацията за съответствие на алуминиевите профили Ленокс, които използваме в нашата работа. С нея производителят удостоверява, че профилите отговарят на посочените в нея стандарти.";

const CERTIFICATES: readonly SupplierCertificateItem[] = [
  {
    src: "/certificates/lenox/declaration.png",
    label: "Декларация за съответствие",
    alt: "Декларация за съответствие — Lenox Aluminium Systems, алуминиеви профили",
    width: 724,
    height: 1024,
  },
];

export const metadata = staticPageMetadata("/sertifikati/lenox");

export default function LenoxCertificatesPage() {
  return (
    <>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <SectionHeading
            as="h1"
            align="start"
            titleClassName="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            Сертификати – Ленокс
          </SectionHeading>
          <p
            className={`max-w-3xl text-pretty text-base leading-relaxed text-slate-700 ${sectionAfterHeadingSpacing}`}
          >
            {INTRO}
          </p>
        </div>
      </div>

      <section className="bg-[var(--background)] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SupplierCertificateGallery items={CERTIFICATES} layout="single" />
        </div>
      </section>
    </>
  );
}
