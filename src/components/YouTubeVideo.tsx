"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "@/content/projects";

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";
/** Състояние „свърши“ в плейъра на YouTube. */
const ENDED = 0;
/** Плейърът може да съобщи време, което е с малко встрани от зададеното. */
const TOLERANCE_S = 1;

/**
 * Адресът на плейъра. Лентата и клавишите за превъртане са изключени, защото с тях може да се стигне
 * до частите преди `start` и след `end`. Пауза става с натискане върху видеото, а целият екран – с наш бутон.
 */
function playerUrl({ youtubeId, start, end }: ProjectVideo): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    hl: "bg",
    controls: "0",
    disablekb: "1",
    playsinline: "1",
    enablejsapi: "1",
    origin: window.location.origin,
    ...(start ? { start: String(start) } : null),
    end: String(end),
  });
  return `${PLAYER_ORIGIN}/embed/${youtubeId}?${params}`;
}

/**
 * Видео от YouTube. Преди клик се вижда само наша картинка и не се прави заявка към Google.
 * Пуска се само частта от `start` до `end`, а накрая пак се показва картинката: иначе бутонът на
 * YouTube пуска видеото от нулата.
 */
export function YouTubeVideo(video: ProjectVideo) {
  const { title, poster, start = 0, end } = video;
  const [playing, setPlaying] = useState(false);
  const [full, setFull] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!playing) return;
    // Бутонът изчезва, затова клавиатурата отива при видеото.
    frameRef.current?.focus();
    // Преди да стигне до `start`, плейърът съобщава време 0.
    let started = false;

    function stop() {
      const hadFocus = boxRef.current?.contains(document.activeElement);
      setPlaying(false);
      setFull(false);
      if (document.fullscreenElement) void document.exitFullscreen();
      if (hadFocus) requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }));
    }

    function onMessage(e: MessageEvent) {
      if (e.origin !== PLAYER_ORIGIN || e.source !== frameRef.current?.contentWindow) return;
      let info: { playerState?: number; currentTime?: number } | null;
      try {
        info = JSON.parse(e.data).info;
      } catch {
        return;
      }
      if (!info || typeof info !== "object") return;
      const { playerState, currentTime } = info;
      if (playerState === ENDED) return stop();
      if (currentTime === undefined) return;
      if (currentTime >= start) started = true;
      if (currentTime > end + TOLERANCE_S || (started && currentTime < start - TOLERANCE_S)) stop();
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing, start, end]);

  // Цял екран се напуска и с Esc, без нашия бутон.
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === boxRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!full) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [full]);

  async function toggleFull() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (full) return setFull(false);
    try {
      await boxRef.current!.requestFullscreen();
    } catch {
      // Safari на iPhone няма цял екран за такова видео – там то запълва прозореца.
      setFull(true);
    }
  }

  return (
    // Външният елемент пази мястото, докато видеото е на цял екран.
    <div className="aspect-video">
      <div
        ref={boxRef}
        className={`overflow-hidden bg-slate-950 ${
          full ? "fixed inset-0 z-[10000]" : "relative h-full rounded-2xl border border-slate-200/90 shadow-sm"
        }`}
      >
        {playing ? (
          <>
            <iframe
              ref={frameRef}
              src={playerUrl(video)}
              title={`Видео: ${title}`}
              className="absolute inset-0 h-full w-full border-0"
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              // След това съобщение плейърът започва да праща времето и състоянието си.
              onLoad={(e) => e.currentTarget.contentWindow?.postMessage(JSON.stringify({ event: "listening" }), PLAYER_ORIGIN)}
            />
            <button
              type="button"
              onClick={toggleFull}
              aria-label={full ? "Изход от цял екран" : "Цял екран"}
              title={full ? "Изход от цял екран" : "Цял екран"}
              className="absolute bottom-3 left-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-950/70 text-white transition-colors hover:bg-slate-950 focus-visible:outline-3 focus-visible:outline-white"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={full ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} />
              </svg>
            </button>
          </>
        ) : (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white"
          >
            <span className="sr-only">Пусни видеото: {title}</span>
            <Image src={poster} alt="" fill sizes="(max-width: 767px) 100vw, 550px" className="object-cover" />
            <span className="absolute inset-0 bg-slate-950/25 transition-colors group-hover:bg-slate-950/10" aria-hidden />
            <span
              className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-900 shadow-lg transition-transform motion-safe:group-hover:scale-105"
              aria-hidden
            >
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
