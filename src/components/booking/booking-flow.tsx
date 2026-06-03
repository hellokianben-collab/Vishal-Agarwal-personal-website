"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  Copy,
  Clock,
  CalendarDays,
  Loader2,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn, formatMoney } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { PackageDTO, SlotDTO } from "@/lib/types";

type Props = {
  packages: PackageDTO[];
  name: string;
  bkash: { number: string; type: string; instructions: string };
  contact: { email: string; whatsapp: string };
  pgwEnabled: boolean;
};

const STEPS = ["Package", "Time", "Details", "Payment"] as const;

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BookingFlow({
  packages,
  name,
  bkash,
  contact,
  pgwEnabled,
}: Props) {
  const params = useSearchParams();
  const paymentParam = params.get("payment");

  const [step, setStep] = useState(0);
  const [pkg, setPkg] = useState<PackageDTO | null>(null);
  const [slots, setSlots] = useState<SlotDTO[]>([]);
  const [slot, setSlot] = useState<SlotDTO | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [pay, setPay] = useState({ trxId: "", senderNumber: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Preselect package from URL (?pkg= or ?type=)
  const typeFilter = params.get("type");
  const visiblePackages = useMemo(
    () =>
      typeFilter
        ? packages.filter((p) => p.category === typeFilter)
        : packages,
    [packages, typeFilter],
  );

  useEffect(() => {
    const pkgId = params.get("pkg");
    if (pkgId) {
      const found = packages.find((p) => p.id === pkgId);
      if (found) {
        setPkg(found);
        setStep(1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((d) => setSlots(d.items || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, []);

  const slotsByDay = useMemo(() => {
    const map = new Map<string, SlotDTO[]>();
    for (const s of slots) {
      const day = formatDate(s.startsAt);
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(s);
    }
    return Array.from(map.entries());
  }, [slots]);

  function selectPackage(p: PackageDTO) {
    setPkg(p);
    setStep(1);
  }

  function goDetails() {
    setStep(2);
  }

  function detailsValid() {
    return (
      form.name.trim().length >= 2 &&
      /\S+@\S+\.\S+/.test(form.email) &&
      form.phone.trim().length >= 5
    );
  }

  async function submitManual() {
    if (!pkg) return;
    if (!pay.trxId.trim() || pay.trxId.trim().length < 4) {
      toast.error("Enter the Bkash Transaction ID (TrxID).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          slotId: slot?.id || null,
          ...form,
          trxId: pay.trxId,
          senderNumber: pay.senderNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Booking failed.");
        return;
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function payWithBkashPgw() {
    if (!pkg) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/bkash/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: pkg.id,
          slotId: slot?.id || null,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.bkashURL) {
        toast.error(data.error || "Could not start Bkash payment.");
        return;
      }
      window.location.href = data.bkashURL;
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function copyNumber() {
    navigator.clipboard.writeText(bkash.number);
    toast.success("Bkash number copied");
  }

  // ---- success screen ----
  if (done) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-20">
        <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <Check className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold">Booking received!</h1>
          <p className="mt-3 text-muted-foreground">
            Thank you, {form.name.split(" ")[0]}. Your request for{" "}
            <span className="text-foreground">{pkg?.name}</span>
            {slot ? (
              <>
                {" "}
                on{" "}
                <span className="text-foreground">
                  {formatDate(slot.startsAt)} at {timeLabel(slot.startsAt)}
                </span>
              </>
            ) : null}{" "}
            is now pending. {name} will verify your payment and confirm by
            email shortly.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild>
              <a href="/">Back to home</a>
            </Button>
            {contact.whatsapp ? (
              <Button asChild variant="outline">
                <a
                  href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Message on WhatsApp
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 md:py-14">
      <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
        Book your session
      </h1>
      <p className="mt-2 text-center text-muted-foreground">
        Four quick steps. Secure your spot with {name}.
      </p>

      {paymentParam === "failed" ? (
        <div className="mt-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-center text-sm text-destructive">
          Your previous payment didn&apos;t go through. You can try again below.
        </div>
      ) : null}

      {/* stepper */}
      <div className="my-8 flex items-center justify-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                i < step
                  ? "border-primary bg-primary text-primary-foreground"
                  : i === step
                    ? "border-primary text-primary"
                    : "border-white/15 text-white/40",
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "hidden text-sm sm:inline",
                i === step ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 ? (
              <div className="h-px w-6 bg-white/10 sm:w-10" />
            ) : null}
          </div>
        ))}
      </div>

      {/* STEP 1 — package */}
      {step === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visiblePackages.map((p) => (
            <button
              key={p.id}
              onClick={() => selectPackage(p)}
              className="group rounded-2xl border border-white/10 bg-card p-5 text-left transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="capitalize">
                  {p.category}
                </Badge>
                {p.popular ? <Badge>Popular</Badge> : null}
              </div>
              <h3 className="mt-3 text-lg font-semibold">{p.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {p.description}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-2xl font-bold text-gradient-gold">
                  {formatMoney(p.price, p.currency)}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {p.durationMins}m
                </span>
              </div>
            </button>
          ))}
          {visiblePackages.length === 0 ? (
            <p className="col-span-full text-center text-muted-foreground">
              No packages available yet.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* STEP 2 — slot */}
      {step === 1 ? (
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="h-4 w-4" /> Pick an available time
          </div>
          {loadingSlots ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : slotsByDay.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-card p-6 text-center text-sm text-muted-foreground">
              No open time slots right now. You can still continue — {name} will
              reach out to schedule after payment.
              <div className="mt-4">
                <Button onClick={goDetails}>Continue without a slot</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {slotsByDay.map(([day, daySlots]) => (
                <div key={day}>
                  <div className="mb-2 text-sm font-medium text-foreground/80">
                    {day}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {daySlots.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setSlot(s);
                          goDetails();
                        }}
                        className={cn(
                          "rounded-lg border px-4 py-2 text-sm transition-colors",
                          slot?.id === s.id
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-white/15 hover:border-primary/50",
                        )}
                      >
                        {timeLabel(s.startsAt)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-6">
            <Button variant="ghost" onClick={() => setStep(0)}>
              ← Change package
            </Button>
          </div>
        </div>
      ) : null}

      {/* STEP 3 — details */}
      {step === 2 ? (
        <div className="mx-auto max-w-xl space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone / WhatsApp</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@email.com"
            />
          </div>
          <div>
            <Label htmlFor="message">
              What do you want help with? (optional)
            </Label>
            <Textarea
              id="message"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="A sentence or two about your business and goals."
            />
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>
              ← Back
            </Button>
            <Button
              onClick={() => detailsValid() && setStep(3)}
              disabled={!detailsValid()}
            >
              Continue to payment
            </Button>
          </div>
        </div>
      ) : null}

      {/* STEP 4 — payment */}
      {step === 3 && pkg ? (
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-white/10 bg-card p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="font-semibold">{pkg.name}</div>
                <div className="text-sm text-muted-foreground">
                  {slot
                    ? `${formatDate(slot.startsAt)} · ${timeLabel(slot.startsAt)}`
                    : "Time to be scheduled"}
                </div>
              </div>
              <div className="text-2xl font-bold text-gradient-gold">
                {formatMoney(pkg.price, pkg.currency)}
              </div>
            </div>

            {/* Auto Bkash (only if merchant configured) */}
            {pgwEnabled ? (
              <div className="mt-5">
                <Button
                  className="w-full gap-2 font-semibold"
                  onClick={payWithBkashPgw}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  Pay {formatMoney(pkg.price, pkg.currency)} with Bkash
                </Button>
                <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="h-px flex-1 bg-white/10" />
                  OR PAY MANUALLY
                  <div className="h-px flex-1 bg-white/10" />
                </div>
              </div>
            ) : null}

            {/* Manual Bkash */}
            {bkash.number ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">
                    Send Money via Bkash ({bkash.type})
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xl font-bold tracking-wide">
                      {bkash.number}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyNumber}
                      className="gap-1"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </Button>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">
                    {bkash.instructions ||
                      `Open Bkash → Send Money → ${bkash.number} → amount ${formatMoney(
                        pkg.price,
                        pkg.currency,
                      )} → then paste the TrxID below.`}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="trx">Bkash Transaction ID (TrxID)</Label>
                    <Input
                      id="trx"
                      value={pay.trxId}
                      onChange={(e) =>
                        setPay({ ...pay, trxId: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g. 9XYZ123ABC"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sender">Your Bkash number</Label>
                    <Input
                      id="sender"
                      value={pay.senderNumber}
                      onChange={(e) =>
                        setPay({ ...pay, senderNumber: e.target.value })
                      }
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                </div>

                <Button
                  className="w-full gap-2 font-semibold"
                  onClick={submitManual}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  Confirm booking
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Your booking stays <b>pending</b> until {name} verifies the
                  payment. You&apos;ll get a confirmation email.
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-300/90">
                Online payment isn&apos;t set up yet. Please contact {name}{" "}
                directly to pay and confirm:
                <div className="mt-3 flex gap-2">
                  {contact.whatsapp ? (
                    <Button asChild size="sm">
                      <a
                        href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                    </Button>
                  ) : null}
                  {contact.email ? (
                    <Button asChild size="sm" variant="outline">
                      <a href={`mailto:${contact.email}`}>Email</a>
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4">
            <Button variant="ghost" onClick={() => setStep(2)}>
              ← Back to details
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
