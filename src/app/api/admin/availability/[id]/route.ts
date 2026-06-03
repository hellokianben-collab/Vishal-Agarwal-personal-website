import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  // Only allow deleting slots that aren't tied to a live booking.
  const slot = await db.availabilitySlot.findUnique({
    where: { id: params.id },
    include: { booking: true },
  });
  if (slot?.booking) {
    return json({ error: "Slot has a booking; manage it from Bookings." }, 400);
  }
  await db.availabilitySlot.delete({ where: { id: params.id } });
  return json({ ok: true });
}
