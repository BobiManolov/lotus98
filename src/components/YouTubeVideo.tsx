"use client";

import Image from "next/image";
import { useState } from "react";

/** Видео от YouTube. Преди клик се вижда само наша картинка и не се прави заявка към Google. */
export function YouTubeVideo({ youtubeId, title, poster }: { youtubeId: string; title: string; poster: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-sm">
      {playing ? (
        <iframe
          // Бутонът изчезва, затова клавиатурата отива при видеото.
          ref={(frame) => frame?.focus()}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&hl=bg`}
          title={`Видео: ${title}`}
          className="absolute inset-0 h-full w-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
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
