import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

const STATUSES = ["pending", "confirmed", "rejected", "completed"];

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  const status = String(b.status || "");
  if (!STATUSES.includes(status)) {
    return json({ error: "Invalid status" }, 400);
  }

  const booking = await db.booking.findUnique({ where: { id: params.id } });
  if (!booking) return json({ error: "Not found" }, 404);

  // Free the reserved slot if the booking is rejected.
  if (status === "rejected" && booking.slotId) {
    await db.availabilitySlot.update({
      where: { id: booking.slotId },
      data: { isBooked: false },
    });
  }
  // Re-reserve the slot if moving back to confirmed/pending.
  if ((status === "confirmed" || status === "pending") && booking.slotId) {
    await db.availabilitySlot.update({
      where: { id: booking.slotId },
      data: { isBooked: true },
    });
  }

  const updated = await db.booking.update({
    where: { id: params.id },
    data: {
      status,
      paidAt: status === "confirmed" ? booking.paidAt ?? new Date() : booking.paidAt,
    },
  });
  return json({ item: updated });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const booking = await db.booking.findUnique({ where: { id: params.id } });
  if (booking?.slotId) {
    await db.availabilitySlot.update({
      where: { id: booking.slotId },
      data: { isBooked: false },
    });
  }
  await db.booking.delete({ where: { id: params.id } });
  return json({ ok: true });
}
