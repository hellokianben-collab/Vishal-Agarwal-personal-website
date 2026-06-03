"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  Check,
  X,
  CheckCheck,
  Trash2,
  Phone,
  Mail,
  Calendar,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatMoney } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { jfetch, sendJSON, del } from "@/lib/admin-client";

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  amount: number;
  currency: string;
  paymentMethod: string;
  trxId: string | null;
  senderNumber: string | null;
  status: string;
  createdAt: string;
  package: { name: string; category: string } | null;
  slot: { startsAt: string; endsAt: string } | null;
};

const FILTERS = ["all", "pending", "confirmed", "completed", "rejected"] as const;

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "destructive" | "secondary"> = {
  pending: "warning",
  confirmed: "success",
  completed: "default",
  rejected: "destructive",
};

export function BookingsManager() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: Booking[] }>("/api/admin/bookings");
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

  async function setStatus(b: Booking, status: string) {
    try {
      await sendJSON(`/api/admin/bookings/${b.id}`, { status }, "PATCH");
      setItems((prev) =>
        prev.map((x) => (x.id === b.id ? { ...x, status } : x)),
      );
      toast.success(`Marked ${status}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function remove(b: Booking) {
    if (!confirm(`Delete booking from ${b.name}?`)) return;
    try {
      await del(`/api/admin/bookings/${b.id}`);
      setItems((prev) => prev.filter((x) => x.id !== b.id));
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((b) => b.status === filter)),
    [items, filter],
  );
  const pendingCount = items.filter((b) => b.status === "pending").length;

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-bold">Bookings</h2>
        <p className="text-sm text-muted-foreground">
          Verify the Bkash TrxID, then confirm or reject each booking.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm capitalize transition-colors",
              filter === f
                ? "border-primary bg-primary/15 text-primary"
                : "border-white/10 text-muted-foreground hover:text-foreground",
            )}
          >
            {f}
            {f === "pending" && pendingCount > 0 ? (
              <span className="ml-1 rounded-full bg-amber-500/30 px-1.5 text-xs text-amber-300">
                {pendingCount}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-muted-foreground">
          No bookings here yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-white/10 bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{b.name}</h3>
                    <Badge variant={STATUS_VARIANT[b.status] || "secondary"}>
                      {b.status}
                    </Badge>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {b.package?.name || "—"} ·{" "}
                    <span className="text-foreground">
                      {formatMoney(b.amount, b.currency)}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  {formatDateTime(b.createdAt)}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <a href={`mailto:${b.email}`} className="hover:text-foreground">
                    {b.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  {b.phone}
                </div>
                {b.slot ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(b.slot.startsAt)}
                  </div>
                ) : null}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Hash className="h-3.5 w-3.5" />
                  TrxID:{" "}
                  <span className="font-mono text-foreground">
                    {b.trxId || "—"}
                  </span>
                  {b.senderNumber ? (
                    <span className="text-xs">from {b.senderNumber}</span>
                  ) : null}
                </div>
              </div>

              {b.message ? (
                <p className="mt-3 rounded-lg bg-white/[0.02] p-3 text-sm text-muted-foreground">
                  “{b.message}”
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {b.status !== "confirmed" ? (
                  <Button
                    size="sm"
                    onClick={() => setStatus(b, "confirmed")}
                    className="gap-1"
                  >
                    <Check className="h-3.5 w-3.5" /> Confirm
                  </Button>
                ) : null}
                {b.status !== "completed" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStatus(b, "completed")}
                    className="gap-1"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Complete
                  </Button>
                ) : null}
                {b.status !== "rejected" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStatus(b, "rejected")}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(b)}
                  className="gap-1 text-muted-foreground"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
