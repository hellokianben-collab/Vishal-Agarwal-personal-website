import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.availabilitySlot.findMany({
    orderBy: { startsAt: "asc" },
    include: { booking: { select: { id: true, name: true, status: true } } },
  });
  return json({ items });
}

// Create one slot. Body: { startsAt: ISO, durationMins?: number }
export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.startsAt) return json({ error: "Start time is required" }, 400);
  const startsAt = new Date(b.startsAt);
  if (isNaN(startsAt.getTime())) return json({ error: "Invalid start time" }, 400);
  const duration = Number(b.durationMins) || 60;
  const endsAt = new Date(startsAt.getTime() + duration * 60 * 1000);
  const item = await db.availabilitySlot.create({ data: { startsAt, endsAt } });
  return json({ item });
}
