import { CtaStrip } from "@/components/CtaStrip";
import { InnerPageHero } from "@/components/InnerPageHero";
import { FaqSection } from "@/components/FaqSection";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/chesto-zadavani-vaprosi");

export default function FaqPage() {
  return (
    <>
      <InnerPageHero
        title="Често задавани въпроси"
        subtitle="Отговори на най-честите въпроси за нашите продукти, монтажния процес и фирмата."
      />
      <FaqSection />
      <CtaStrip variant="services" sectionClassName="bg-[#f8f9fa] py-14 sm:py-16" />
    </>
  );
}
