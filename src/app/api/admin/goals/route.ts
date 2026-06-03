import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.goal.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { tasks: { orderBy: { order: "asc" } } },
  });
  return json({ items });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.title?.trim()) return json({ error: "Title is required" }, 400);
  const count = await db.goal.count();
  const item = await db.goal.create({
    data: {
      title: String(b.title).trim(),
      body: b.body ? String(b.body) : null,
      targetAt: b.targetAt ? new Date(b.targetAt) : null,
      visible: b.visible ?? true,
      order: count,
    },
    include: { tasks: true },
  });
  return json({ item });
}
