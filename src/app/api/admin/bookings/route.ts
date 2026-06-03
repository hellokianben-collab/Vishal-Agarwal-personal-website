import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      package: { select: { name: true, category: true } },
      slot: { select: { startsAt: true, endsAt: true } },
    },
  });
  return json({ items });
}
