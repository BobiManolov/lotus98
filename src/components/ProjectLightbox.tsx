"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { ProjectPhoto } from "@/content/projects";

/** Толкова пиксела трябва да мине пръстът, за да се смени снимката. */
const SWIPE_DISTANCE = 45;

const ROUND_BUTTON =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const projectPhotoSrc = (photo: ProjectPhoto) => `/images/snimki/${photo.file}`;

/**
 * Снимките на цял екран. <dialog> сам държи клавиатурата вътре, затваря се с Esc
 * и стои над банера за бисквитки и плаващите бутони.
 */
export function ProjectLightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: readonly ProjectPhoto[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);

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

  const count = photos.length;
  const go = (step: number) => onChange((index + step + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowLeft" ? -1 : 1);
  };

  const cancelSwipe = () => {
    touchStart.current = null;
    setDrag(null);
  };

  const onTouchStart = (event: TouchEvent) => {
    // С два пръста или при увеличена снимка човекът я разглежда, а не я сменя.
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
    if (event.touches.length > 1 || zoomed) return cancelSwipe();
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const onTouchMove = (event: TouchEvent) => {
    if (!touchStart.current) return;
    const dx = event.touches[0].clientX - touchStart.current.x;
    const dy = event.touches[0].clientY - touchStart.current.y;
    if (drag !== null || (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy))) setDrag(dx);
  };

  const onTouchEnd = () => {
    if (drag !== null && Math.abs(drag) >= SWIPE_DISTANCE) go(drag > 0 ? -1 : 1);
    cancelSwipe();
  };

  // Съседните снимки стоят отстрани – зареждат се предварително и се виждат при плъзгане.
  const slides = [-1, 0, 1].map((position) => ({ position, photo: photos[(index + position + count) % count] }));

  return (
    <dialog
      ref={dialogRef}
      aria-label="Снимки на цял екран"
      onClose={onClose}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden bg-slate-950 text-white open:flex"
    >
      <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3">
        <p className="text-base font-semibold tabular-nums text-white/80">
          {index + 1} / {count}
        </p>
        <button type="button" onClick={onClose} className={ROUND_BUTTON} aria-label="Затвори">
          <Icon path="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <div
        className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={cancelSwipe}
      >
        {slides.map(({ position, photo }) => (
          <div
            key={photo.file}
            aria-hidden={position !== 0}
            className={`absolute inset-0 ${drag === null ? "transition-transform duration-300 ease-out motion-reduce:transition-none" : ""}`}
            style={{ transform: `translateX(calc(${position * 100}% + ${drag ?? 0}px))` }}
          >
            <Image
              src={projectPhotoSrc(photo)}
              alt={photo.caption}
              fill
              sizes="100vw"
              loading="eager"
              draggable={false}
              className="object-contain"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => go(-1)}
          className={`${ROUND_BUTTON} absolute left-3 top-1/2 -translate-y-1/2 sm:left-5`}
          aria-label="Предишна снимка"
        >
          <Icon path="M15 5l-7 7 7 7" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className={`${ROUND_BUTTON} absolute right-3 top-1/2 -translate-y-1/2 sm:right-5`}
          aria-label="Следваща снимка"
        >
          <Icon path="M9 5l7 7-7 7" />
        </button>
      </div>

      <p aria-live="polite" className="shrink-0 px-4 pb-6 pt-4 text-center text-base font-medium">
        {photos[index].caption}
      </p>
    </dialog>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  );
}
