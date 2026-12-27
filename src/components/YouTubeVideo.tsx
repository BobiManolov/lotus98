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
 * до частите преди `start` и след `end`. Пауза става с натискане върху видеото.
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
  const frameRef = useRef<HTMLIFrameElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!playing) return;
    // Бутонът изчезва, затова клавиатурата отива при видеото.
    frameRef.current?.focus();
    // Преди да стигне до `start`, плейърът съобщава време 0.
    let started = false;

    function stop() {
      const hadFocus = document.activeElement === frameRef.current;
      setPlaying(false);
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

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-sm">
      {playing ? (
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
  );
}
