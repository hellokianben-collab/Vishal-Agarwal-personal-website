import { db } from "@/lib/db";
import { json } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public: open, future, not-yet-booked slots for the booking calendar.
export async function GET() {
  const items = await db.availabilitySlot.findMany({
    where: { isBooked: false, startsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
    select: { id: true, startsAt: true, endsAt: true },
  });
  return json({ items });
}
