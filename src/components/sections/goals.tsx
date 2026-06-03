import { Reveal, SectionHeading } from "@/components/reveal";
import { Badge } from "@/components/ui/badge";
import { goalProgress, formatDate } from "@/lib/format";
import type { GoalDTO } from "@/lib/types";
import { Check, Target } from "lucide-react";

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function GoalsSection({ items }: { items: GoalDTO[] }) {
  if (items.length === 0) return null;
  return (
    <section id="goals" className="section-pad relative">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="In Motion"
          title="Current Goals"
          subtitle="What I'm building right now — tracked in the open."
        />

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((goal, i) => {
            const progress = goalProgress(goal.tasks);
            return (
              <Reveal key={goal.id} delay={(i % 2) * 0.1}>
                <div className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-card p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <Target className="h-4 w-4" />
                      </span>
                      <h3 className="text-lg font-semibold">{goal.title}</h3>
                    </div>
                    <Badge variant={progress === 100 ? "success" : "default"}>
                      {progress}%
                    </Badge>
                  </div>

                  {goal.body ? (
                    <p className="text-sm text-muted-foreground">{goal.body}</p>
                  ) : null}

                  <ProgressBar value={progress} />

                  {goal.tasks.length ? (
                    <ul className="mt-1 space-y-2">
                      {goal.tasks.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span
                            className={
                              t.done
                                ? "flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                : "flex h-5 w-5 items-center justify-center rounded-full border border-white/20"
                            }
                          >
                            {t.done ? <Check className="h-3 w-3" /> : null}
                          </span>
                          <span
                            className={
                              t.done
                                ? "text-muted-foreground line-through"
                                : "text-foreground/90"
                            }
                          >
                            {t.title}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {goal.targetAt ? (
                    <p className="mt-auto pt-2 text-xs text-muted-foreground/70">
                      Target: {formatDate(goal.targetAt)}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
