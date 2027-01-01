"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type SupplierCertificateItem = {
  src: string;
  label: string;
  alt: string;
  /** Истинските размери на файла в пиксели. По тях се пази мястото, преди снимката да се зареди. */
  width: number;
  height: number;
};

export type SupplierCertificateGalleryLayout = "grid" | "twoThenOne" | "single";

/** `wide`: centered landscape-friendly width (e.g. OHIM certificate). `narrow`: one column width, portrait-friendly. */
export type SecondRowWidthMode = "wide" | "narrow";

const HALF_COL_SIZES = "(max-width: 1024px) 100vw, calc((min(72rem,100vw) - 3rem) / 2)";
const WIDE_CENTER_SIZES = "(max-width: 1024px) 100vw, min(52rem, calc(100vw - 2rem))";
/** Matches `lg:grid-cols-2` + `lg:gap-8` sibling column width */
const SECOND_ROW_NARROW_WRAP = "w-full min-w-0 max-w-full lg:max-w-[calc((100%-2rem)/2)]";
const SECOND_ROW_WIDE_WRAP = "w-full min-w-0 max-w-4xl xl:max-w-[52rem]";

const LIGHTBOX_BUTTON = "btn btn-small border border-white/30 text-white hover:bg-white/15";

/** Ширина, при която целият сертификат се вижда: 6rem са лентата с бутоните и полетата. */
const fitWidth = ({ width, height }: SupplierCertificateItem) => `min(100vw - 2rem, (100dvh - 6rem) * ${width / height})`;
/** При увеличение: 2,5 пъти, но поне истинската ширина на файла. */
const zoomedWidth = (item: SupplierCertificateItem) => `max(${item.width}px, 2.5 * ${fitWidth(item)})`;

/**
 * Сертификатът на цял екран. <dialog> сам вкарва фокуса вътре, държи го там, затваря се с Esc,
 * връща фокуса след затваряне и стои над плаващите бутони и банера.
 */
function CertificateLightbox({ item, onClose }: { item: SupplierCertificateItem; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  // Увеличеният сертификат се отваря от горната му част, по средата.
  useEffect(() => {
    const box = scrollRef.current;
    if (box && zoomed) box.scrollTo({ left: (box.scrollWidth - box.clientWidth) / 2, top: 0 });
  }, [zoomed]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={item.label}
      onClose={onClose}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden bg-slate-950 text-white open:flex"
    >
      <div className="flex shrink-0 items-center justify-end gap-2.5 px-4 py-2.5">
        <p className="mr-auto min-w-0 truncate text-base font-semibold max-sm:hidden">{item.label}</p>
        <button type="button" className={LIGHTBOX_BUTTON} aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>
          {zoomed ? "Намалете" : "Увеличете"}
        </button>
        <button type="button" className={LIGHTBOX_BUTTON} onClick={() => dialogRef.current?.close()}>
          Затворете
        </button>
      </div>
      <div ref={scrollRef} className="flex min-h-0 flex-1 overflow-auto overscroll-contain p-4 pt-1" tabIndex={zoomed ? 0 : -1}>
        <Image
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          className={`m-auto h-auto max-w-none shrink-0 bg-white ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
          style={{ width: `calc(${zoomed ? zoomedWidth(item) : fitWidth(item)})` }}
          sizes="100vw"
          onClick={() => setZoomed((value) => !value)}
        />
      </div>
    </dialog>
  );
}

function CertificatePreviewCard({
  item,
  onOpen,
  sizes,
}: {
  item: SupplierCertificateItem;
  onOpen: (item: SupplierCertificateItem) => void;
  sizes: string;
}) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.04]">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="group w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40"
      >
        <span className="sr-only">Отворете по-голям изглед: {item.label}</span>
        <div className="flex w-full items-center justify-center bg-slate-50/35 px-2 py-2 sm:px-3 sm:py-3">
          {/* Мястото е запазено предварително, за да не подскача страницата. Не е по-голямо от самия файл. */}
          <div
            className="relative"
            style={{
              aspectRatio: `${item.width} / ${item.height}`,
              width: `min(100%, ${item.width}px, min(72vh, 820px) * ${item.width / item.height})`,
            }}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              className="object-contain transition-opacity duration-200 group-hover:opacity-92"
              sizes={sizes}
            />
          </div>
        </div>
      </button>
      <figcaption className="border-t border-slate-100 px-3 py-2.5 text-center text-sm font-semibold text-slate-800 sm:px-4 sm:py-3">
        {item.label}
      </figcaption>
    </figure>
  );
}

export function SupplierCertificateGallery({
  items,
  layout = "grid",
  secondRowWidth = "wide",
}: {
  items: readonly SupplierCertificateItem[];
  layout?: SupplierCertificateGalleryLayout;
  secondRowWidth?: SecondRowWidthMode;
}) {
  const [active, setActive] = useState<SupplierCertificateItem | null>(null);

  const useTwoThenOne = layout === "twoThenOne" && items.length >= 3;
  const inGrid = useTwoThenOne ? items.slice(0, 2) : items;
  const narrow = secondRowWidth === "narrow";

  return (
    <>
      <div className="flex flex-col gap-6 sm:gap-7 lg:gap-8">
        <ul className={`grid grid-cols-1 items-start gap-6 sm:gap-7 lg:gap-8 ${layout === "single" ? "mx-auto w-full max-w-xl" : "lg:grid-cols-2"}`}>
          {inGrid.map((item) => (
            <li key={item.src} className="min-w-0">
              <CertificatePreviewCard item={item} onOpen={setActive} sizes={HALF_COL_SIZES} />
            </li>
          ))}
        </ul>
        {useTwoThenOne ? (
          <div className="flex w-full justify-center">
            <div className={narrow ? SECOND_ROW_NARROW_WRAP : SECOND_ROW_WIDE_WRAP}>
              <CertificatePreviewCard item={items[2]} onOpen={setActive} sizes={narrow ? HALF_COL_SIZES : WIDE_CENTER_SIZES} />
            </div>
          </div>
        ) : null}
      </div>

      {active ? <CertificateLightbox item={active} onClose={() => setActive(null)} /> : null}
    </>
  );
}
