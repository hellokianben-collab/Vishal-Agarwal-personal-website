import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  const data: Record<string, unknown> = {};
  if ("title" in b) data.title = b.title;
  if ("body" in b) data.body = b.body;
  if ("visible" in b) data.visible = Boolean(b.visible);
  if ("order" in b) data.order = Number(b.order);
  if ("targetAt" in b) data.targetAt = b.targetAt ? new Date(b.targetAt) : null;

  const item = await db.goal.update({
    where: { id: params.id },
    data,
    include: { tasks: { orderBy: { order: "asc" } } },
  });
  return json({ item });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  await db.goal.delete({ where: { id: params.id } });
  return json({ ok: true });
}
