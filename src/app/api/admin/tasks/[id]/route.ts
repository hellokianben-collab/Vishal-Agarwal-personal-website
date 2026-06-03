import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  const data: Record<string, unknown> = {};
  if ("title" in b) data.title = b.title;
  if ("done" in b) data.done = Boolean(b.done);
  if ("order" in b) data.order = Number(b.order);
  const task = await db.goalTask.update({ where: { id: params.id }, data });
  return json({ task });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  await db.goalTask.delete({ where: { id: params.id } });
  return json({ ok: true });
}
