import { CtaStrip } from "@/components/CtaStrip";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { SectionHeading } from "@/components/SectionHeading";
import { YouTubeVideo } from "@/components/YouTubeVideo";
import { PROJECT_VIDEOS } from "@/content/projects";
import { staticPageMetadata } from "@/lib/seo";

export const metadata = staticPageMetadata("/galeriya");

export default function GalleryPage() {
  return (
    <>
      <ProjectsGallery />

      <section className="bg-slate-100 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading align="start" titleClassName="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Видео
          </SectionHeading>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Видеата са от нашия канал в YouTube и се зареждат оттам, когато ги пуснете.
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-6">
            {PROJECT_VIDEOS.map((video) => (
              <div key={video.youtubeId}>
                <YouTubeVideo {...video} />
                <h3 className="mt-3 text-base font-semibold text-slate-900">{video.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaStrip variant="services" sectionClassName="bg-white py-14 sm:py-16" />
    </>
  );
}
