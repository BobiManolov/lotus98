import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { HERO, HOME_TRUST_STATS, RESPONSE_TIME } from "@/content/site";

const BENEFITS = [
  "Безплатна доставка в София при дограма с монтаж",
  "Безплатен оглед при поръчка на дограма",
  `Отговор до ${RESPONSE_TIME}`,
  "Гаранция от производител",
];

/**
 * Телефонът тегли само своята снимка, а компютърът – само своята.
 * На телефон снимката е горе и прелива в зелено, от 640 px нагоре запълва целия екран.
 */
function HeroPhoto() {
  const common = { alt: "", sizes: "100vw" };
  const desktop = getImageProps({ ...common, src: "/images/snimki/hero-baza.webp", width: 2000, height: 917 }).props;
  const phone = getImageProps({
    ...common,
    src: "/images/snimki/hero-baza-bus.webp",
    width: 2000,
    height: 917,
  }).props;

  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
      <source srcSet={phone.srcSet} sizes={phone.sizes} />
      <img
        src={desktop.src}
        alt=""
        fetchPriority="high"
        className="absolute inset-x-0 top-0 aspect-[4/3] w-full object-cover object-[38%_50%] max-sm:[@media(max-height:700px)]:aspect-[16/10] sm:aspect-auto sm:h-full sm:object-[50%_55%]"
      />
    </picture>
  );
}

/**
 * --u е 1% от височината на екрана, но на тесни екрани не повече от 0,72% от ширината.
 * От 1024 px нагоре всички размери се смятат от него, затова пропорциите са еднакви на всеки монитор.
 */
export function HomeHero() {
  return (
    <section
      className="relative isolate flex min-h-[min(calc(100svh-73px),54rem)] w-full max-w-full shrink-0 flex-col overflow-hidden bg-brand-900 lg:min-h-[calc(100svh-81px)] lg:[--u:min(1svh,0.72vw)]"
      aria-labelledby="hero-brand"
    >
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <HeroPhoto />
        <div className="absolute inset-x-0 top-0 aspect-[4/3] bg-[linear-gradient(180deg,transparent_55%,var(--color-brand-900)_100%)] sm:hidden [@media(max-height:700px)]:aspect-[16/10] [@media(max-height:700px)]:bg-[linear-gradient(180deg,transparent_30%,var(--color-brand-900)_92%)]" />
        <div className="absolute inset-0 hidden bg-slate-950/20 sm:block" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(2,6,23,0.18)_0%,rgba(2,6,23,0.06)_45%,rgba(2,6,23,0.72)_85%,rgba(2,6,23,0.8)_100%)] sm:block" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(56%_80%_at_50%_46%,rgba(2,6,23,0.64)_0%,rgba(2,6,23,0.44)_45%,rgba(2,6,23,0.12)_78%,transparent_100%)] sm:block" />
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-end px-4 pb-6 pt-[56vw] sm:justify-center sm:px-6 sm:py-12 lg:px-8 lg:py-6 max-sm:[@media(max-height:700px)]:pb-4 max-sm:[@media(max-height:700px)]:pt-[42vw]">
        <div className="mx-auto w-full max-w-7xl text-center">
          {/* „98 LTD“ е много по-леко от „LOTOS“, затова логото е изместено леко надясно – така изглежда в средата. */}
          <Image
            src="/images/logo/logo-new.png"
            alt=""
            width={2936}
            height={757}
            sizes="(min-width: 1024px) 32rem, 1px"
            className="mx-auto mb-[calc(5.8*var(--u))] hidden h-[clamp(4rem,calc(10.7*var(--u)),8rem)] w-auto translate-x-[3.5%] [filter:brightness(0)_invert(1)_drop-shadow(0_2px_14px_rgb(2_6_23/0.55))] [@media(min-width:1024px)_and_(min-height:620px)]:block"
          />
          <h1
            id="hero-brand"
            className="text-[27px] font-bold max-sm:[@media(max-height:700px)]:text-[25px] leading-[1.12] tracking-tight text-white [text-shadow:0_2px_18px_rgb(0_0_0/_0.45)] sm:text-[36px] lg:mx-auto lg:max-w-[18em] lg:text-balance lg:text-[clamp(2.5rem,calc(6.4*var(--u)),4.5rem)] lg:leading-[1.1]"
          >
            Качествена дограма директно от производител
          </h1>
          <p className="mx-auto mt-4 text-balance text-[14px] max-sm:[@media(max-height:700px)]:mt-3 max-sm:[@media(max-height:700px)]:text-[13px] font-normal leading-relaxed text-white [text-shadow:0_1px_8px_rgb(0_0_0/_0.55)] sm:text-[15px] lg:mt-[calc(1.8*var(--u))] lg:text-[clamp(0.95rem,calc(1.9*var(--u)),1.33rem)] lg:leading-normal">
            Алуминиева и PVC дограма, комарници и щори. Производство, доставка и монтаж в София.
          </p>

          {/* Двата бутона са еднакво широки, за да е средата между тях точно под средата на текста. */}
          <div className="mx-auto mt-6 grid max-w-[21.4rem] grid-cols-2 gap-3 text-[14px] font-semibold sm:mt-8 lg:mt-[calc(3.6*var(--u))] lg:max-w-[clamp(22.25rem,calc(44.5*var(--u)),30.25rem)] lg:gap-3.5 lg:text-[clamp(0.9rem,calc(1.74*var(--u)),1.17rem)]">
            <Link
              href={HERO.secondaryCta.href}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-white px-3 text-brand-900 transition hover:bg-slate-100 sm:bg-brand-800 sm:text-white sm:hover:bg-brand-900 lg:min-h-[clamp(2.75rem,calc(5.5*var(--u)),3.8rem)]"
            >
              Цени
            </Link>
            <Link
              href={HERO.primaryCta.href}
              className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-md border-2 border-white bg-transparent px-3 text-white transition hover:border-white/85 hover:bg-white/10 lg:min-h-[clamp(2.75rem,calc(5.5*var(--u)),3.8rem)]"
            >
              Поискайте оферта
            </Link>
          </div>
        </div>
      </div>

      <ul
        className="relative z-10 mx-auto grid w-full max-w-4xl shrink-0 list-none grid-cols-3 px-3 pb-24 sm:px-6 sm:pb-8 lg:max-w-[clamp(46rem,calc(98*var(--u)),64rem)] lg:pb-[calc(3.2*var(--u))]"
        role="list"
      >
        {HOME_TRUST_STATS.map((stat, i) => (
          <li key={stat.label} className={`px-2 text-center text-white ${i > 0 ? "border-l border-white/30" : ""}`}>
            <span className="block text-[20px] font-extrabold leading-none tracking-tight [text-shadow:0_2px_12px_rgb(0_0_0/_0.6)] sm:text-[27px] lg:text-[clamp(2rem,calc(4.8*var(--u)),3.35rem)]">
              {stat.value}
            </span>
            <span className="mt-1.5 block text-[12px] font-medium leading-snug [text-shadow:0_1px_6px_rgb(0_0_0/_0.7)] sm:text-[14.5px] lg:mt-[calc(0.8*var(--u))] lg:text-[clamp(0.9rem,calc(1.78*var(--u)),1.22rem)]">
              {stat.label}
            </span>
          </li>
        ))}
      </ul>

      {/* Отстоянието е еднакво отляво и отдясно: така редът е в средата и не влиза под кръглите бутони. */}
      <div className="relative z-10 hidden shrink-0 border-t border-white/15 bg-slate-900/45 px-6 py-3 backdrop-blur-[2px] sm:block lg:px-40 lg:py-[clamp(0.56rem,calc(1.5*var(--u)),1.1rem)]">
        {/* До 1600 px са два реда по две, а нагоре – един ред. */}
        <ul
          className="mx-auto flex max-w-[58em] list-none flex-wrap justify-center gap-x-[2.2em] gap-y-1 p-0 text-[12.5px] text-white/90 min-[1150px]:text-[clamp(0.84rem,min(calc(1.5*var(--u)),0.85vw),1.06rem)] min-[1600px]:max-w-none min-[1600px]:flex-nowrap"
          role="list"
        >
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex gap-[0.5em] whitespace-nowrap">
              <span className="font-bold" aria-hidden>
                ✓
              </span>
              {benefit}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
