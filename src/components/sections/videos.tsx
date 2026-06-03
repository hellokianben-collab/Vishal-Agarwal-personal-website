import { Reveal, SectionHeading } from "@/components/reveal";
import { youtubeId } from "@/lib/format";
import type { VideoDTO } from "@/lib/types";

function VideoEmbed({ video }: { video: VideoDTO }) {
  const ytId = youtubeId(video.url);
  if (ytId) {
    return (
      <iframe
        className="aspect-video w-full rounded-xl border border-white/10"
        src={`https://www.youtube.com/embed/${ytId}`}
        title={video.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  return (
    <video
      src={video.url}
      controls
      poster={video.thumbnail || undefined}
      className="aspect-video w-full rounded-xl border border-white/10 bg-black"
    />
  );
}

export function VideosSection({ items }: { items: VideoDTO[] }) {
  if (items.length === 0) return null;
  return (
    <section id="videos" className="section-pad relative">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Watch"
          title="Videos"
          subtitle="Talks, lessons, and behind-the-scenes."
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((v, i) => (
            <Reveal key={v.id} delay={(i % 3) * 0.1}>
              <div className="flex flex-col gap-3">
                <VideoEmbed video={v} />
                <h3 className="text-sm font-medium text-foreground/90">
                  {v.title}
                </h3>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
