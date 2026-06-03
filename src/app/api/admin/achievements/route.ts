import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.achievement.findMany({
    orderBy: [{ pinned: "desc" }, { order: "asc" }, { date: "desc" }],
  });
  return json({ items });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.title?.trim()) return json({ error: "Title is required" }, 400);
  const count = await db.achievement.count();
  const item = await db.achievement.create({
    data: {
      title: String(b.title).trim(),
      body: b.body ? String(b.body) : null,
      mediaUrl: b.mediaUrl || null,
      mediaType: b.mediaType || null,
      category: b.category || null,
      date: b.date ? new Date(b.date) : new Date(),
      visible: b.visible ?? true,
      pinned: b.pinned ?? false,
      order: count,
    },
  });
  return json({ item });
}
