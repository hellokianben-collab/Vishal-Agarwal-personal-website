"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { jfetch, sendJSON, del } from "@/lib/admin-client";
import { formatDate } from "@/lib/format";

type Slot = {
  id: string;
  startsAt: string;
  endsAt: string;
  isBooked: boolean;
  booking: { id: string; name: string; status: string } | null;
};

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AvailabilityManager() {
  const [items, setItems] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState(60);
  const [adding, setAdding] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: Slot[] }>("/api/admin/availability");
      setItems(d.items);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!start) {
      toast.error("Pick a date & time");
      return;
    }
    setAdding(true);
    try {
      await sendJSON("/api/admin/availability", {
        startsAt: new Date(start).toISOString(),
        durationMins: duration,
      });
      toast.success("Slot added");
      setStart("");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setAdding(false);
    }
  }

  async function remove(s: Slot) {
    try {
      await del(`/api/admin/availability/${s.id}`);
      setItems((prev) => prev.filter((x) => x.id !== s.id));
      toast.success("Removed");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  // group by day
  const byDay = new Map<string, Slot[]>();
  for (const s of items) {
    const day = formatDate(s.startsAt);
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day)!.push(s);
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-bold">Availability</h2>
        <p className="text-sm text-muted-foreground">
          Add the time slots clients can book on the calendar.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-white/10 bg-card p-4">
        <div>
          <Label>Date & time</Label>
          <Input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-56"
          />
        </div>
        <div>
          <Label>Duration (min)</Label>
          <Input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-28"
          />
        </div>
        <Button onClick={add} disabled={adding} className="gap-1">
          {adding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Add slot
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-muted-foreground">
          <Clock className="mx-auto mb-3 h-8 w-8" />
          No slots yet. Add some above.
        </div>
      ) : (
        <div className="space-y-5">
          {Array.from(byDay.entries()).map(([day, slots]) => (
            <div key={day}>
              <div className="mb-2 text-sm font-medium text-foreground/80">
                {day}
              </div>
              <div className="flex flex-wrap gap-2">
                {slots.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      s.isBooked
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-white/15"
                    }`}
                  >
                    <span>{timeLabel(s.startsAt)}</span>
                    {s.isBooked ? (
                      <Badge variant="success">
                        {s.booking?.name || "Booked"}
                      </Badge>
                    ) : (
                      <button
                        onClick={() => remove(s)}
                        className="text-muted-foreground/60 hover:text-destructive"
                        title="Remove slot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
