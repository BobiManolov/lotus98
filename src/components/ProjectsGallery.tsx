"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { InnerPageHero } from "@/components/InnerPageHero";
import { ProjectLightbox, projectPhotoSrc } from "@/components/ProjectLightbox";
import { PROJECT_CATEGORIES, PROJECT_PHOTOS, PROJECTS_HERO, type ProjectCategory } from "@/content/projects";

const FILTERS: readonly { label: string; category: ProjectCategory | null }[] = [
  { label: "Всички", category: null },
  ...PROJECT_CATEGORIES.map((category) => ({ label: category, category })),
];

export function ProjectsGallery() {
  const [category, setCategory] = useState<ProjectCategory | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const photos = category ? PROJECT_PHOTOS.filter((photo) => photo.category === category) : PROJECT_PHOTOS;

  const close = () => {
    if (active === null) return;
    setActive(null);
    // Клавиатурата се връща на последно разгледаната снимка.
    const button = gridRef.current?.querySelectorAll("button")[active];
    requestAnimationFrame(() => button?.focus());
  };

  return (
    <>
      <InnerPageHero
        title={PROJECTS_HERO.title}
        subtitle={PROJECTS_HERO.subtitle}
        actions={
          <div role="group" aria-label="Категории снимки" className="flex flex-wrap justify-center gap-2">
            {FILTERS.map((filter) => {
              const selected = filter.category === category;
              return (
                <button
                  key={filter.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(filter.category)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    selected
                      ? "border-white bg-white text-brand-900"
                      : "border-white/50 bg-slate-950/45 text-white hover:bg-slate-950/70"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        }
      />

      <section className="bg-[var(--background)] py-10 sm:py-14" aria-label="Снимки">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p role="status" className="sr-only">
            Брой снимки: {photos.length}
          </p>
          <ul ref={gridRef} className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-6 lg:grid-cols-3">
            {photos.map((photo, i) => (
              <li key={photo.file}>
                <figure>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl border border-slate-200/90 bg-slate-100 shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-dark sm:rounded-2xl"
                  >
                    <span className="sr-only">Отвори на цял екран: </span>
                    <Image
                      src={projectPhotoSrc(photo)}
                      alt={photo.caption}
                      fill
                      sizes="(max-width: 1023px) 50vw, 360px"
                      className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                    />
                  </button>
                  <figcaption className="mt-2 text-sm font-medium leading-snug text-slate-700 sm:mt-3 sm:text-base">
                    {photo.caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {active !== null ? (
        <ProjectLightbox photos={photos} index={active} onChange={setActive} onClose={close} />
      ) : null}
    </>
  );
}
