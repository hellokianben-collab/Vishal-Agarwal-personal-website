import Image from "next/image";
import { Reveal } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";

export function AboutSection({
  name,
  tagline,
  bio,
  photoUrl,
  stats,
}: {
  name: string;
  tagline: string;
  bio: string;
  photoUrl?: string;
  stats: { label: string; value: string }[];
}) {
  return (
    <section id="about" className="section-pad relative">
      <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-4 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-primary/20 via-transparent to-rose-500/10 blur-2xl" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 glass">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                  <span className="text-5xl">📸</span>
                  <p className="px-6 text-sm">
                    Upload your photo in the Admin Panel → Settings
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <Badge className="mb-4">About</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Meet {name}
          </h2>
          <p className="mt-2 text-lg font-medium text-primary">{tagline}</p>
          <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
            {bio || "Add your story from the Admin Panel → Settings → Bio."}
          </p>

          {stats.length ? (
            <div className="mt-8 grid grid-cols-3 gap-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center"
                >
                  <div className="text-2xl font-bold text-gradient-gold">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
