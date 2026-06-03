import Image from "next/image";
import { Reveal, SectionHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { AchievementDTO } from "@/lib/types";
import { Award, Pin } from "lucide-react";

function MediaBlock({ item }: { item: AchievementDTO }) {
  if (!item.mediaUrl) return null;
  if (item.mediaType === "video") {
    return (
      <video
        src={item.mediaUrl}
        controls
        className="aspect-video w-full rounded-lg border border-white/10 bg-black object-cover"
      />
    );
  }
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10">
      <Image
        src={item.mediaUrl}
        alt={item.title}
        fill
        className="object-cover"
        unoptimized
      />
    </div>
  );
}

export function AchievementsSection({ items }: { items: AchievementDTO[] }) {
  return (
    <section id="achievements" className="section-pad relative bg-white/[0.015]">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Track Record"
          title="Work & Achievements"
          subtitle="A living record of milestones, awards, and results."
        />

        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Achievements will appear here. Add them from the Admin Panel.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <Reveal key={item.id} delay={(i % 3) * 0.1}>
                <article className="group flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-card p-5 transition-colors hover:border-primary/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <Award className="h-4 w-4" />
                      </span>
                      {item.category ? (
                        <Badge variant="outline">{item.category}</Badge>
                      ) : null}
                    </div>
                    {item.pinned ? (
                      <Pin className="h-4 w-4 text-primary" />
                    ) : null}
                  </div>

                  <MediaBlock item={item} />

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold leading-snug">
                      {item.title}
                    </h3>
                    {item.body ? (
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    ) : null}
                  </div>

                  <time className="text-xs text-muted-foreground/70">
                    {formatDate(item.date)}
                  </time>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
