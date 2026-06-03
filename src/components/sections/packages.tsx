import Link from "next/link";
import { Reveal, SectionHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatMoney } from "@/lib/utils";
import type { PackageDTO } from "@/lib/types";
import { Check, Clock, Sparkles } from "lucide-react";

function PackageCard({ pkg }: { pkg: PackageDTO }) {
  const features = (pkg.features || "")
    .split("\n")
    .map((f) => f.trim())
    .filter(Boolean);

  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-2xl border bg-card p-6",
        pkg.popular ? "border-primary/60 shadow-lg shadow-primary/10" : "border-white/10",
      )}
    >
      {pkg.popular ? (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="gap-1 bg-primary text-primary-foreground">
            <Sparkles className="h-3 w-3" /> Most Popular
          </Badge>
        </div>
      ) : null}

      <h3 className="text-xl font-semibold">{pkg.name}</h3>
      {pkg.description ? (
        <p className="mt-2 text-sm text-muted-foreground">{pkg.description}</p>
      ) : null}

      <div className="mt-5 flex items-end gap-1">
        <span className="text-4xl font-bold text-gradient-gold">
          {formatMoney(pkg.price, pkg.currency)}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        {pkg.durationMins} min session
      </div>

      {features.length ? (
        <ul className="mt-6 flex-1 space-y-3">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="text-foreground/90">{f}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex-1" />
      )}

      <Button
        asChild
        className="mt-6 w-full font-semibold"
        variant={pkg.popular ? "default" : "outline"}
      >
        <Link href={`/book?pkg=${pkg.id}`}>Book this</Link>
      </Button>
    </div>
  );
}

export function PackagesSection({ items }: { items: PackageDTO[] }) {
  const mentorship = items.filter((p) => p.category === "mentorship");
  const consultancy = items.filter((p) => p.category === "consultancy");

  return (
    <section id="pricing" className="section-pad relative bg-white/[0.015]">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Work With Me"
          title="Mentorship & Consultancy"
          subtitle="Choose the path that fits where you are. Every option ends with you having a clear plan and momentum."
        />

        {consultancy.length ? (
          <div className="mb-14">
            <Reveal className="mb-6 text-center">
              <h3 className="text-xl font-semibold text-white/80">
                Consultancy
              </h3>
              <p className="text-sm text-muted-foreground">
                One-off, high-impact sessions to break through a specific
                problem.
              </p>
            </Reveal>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {consultancy.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.1}>
                  <PackageCard pkg={p} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}

        {mentorship.length ? (
          <div>
            <Reveal className="mb-6 text-center">
              <h3 className="text-xl font-semibold text-white/80">
                Mentorship
              </h3>
              <p className="text-sm text-muted-foreground">
                Ongoing partnership to compound your growth over time.
              </p>
            </Reveal>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {mentorship.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.1}>
                  <PackageCard pkg={p} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}

        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Packages will appear here once added in the Admin Panel.
          </p>
        ) : null}
      </div>
    </section>
  );
}
