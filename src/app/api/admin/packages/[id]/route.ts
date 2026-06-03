import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const k of ["name", "category", "description", "features", "currency"]) {
    if (k in b) data[k] = b[k];
  }
  if ("price" in b) data.price = Number(b.price);
  if ("durationMins" in b) data.durationMins = Number(b.durationMins);
  if ("popular" in b) data.popular = Boolean(b.popular);
  if ("visible" in b) data.visible = Boolean(b.visible);
  if ("order" in b) data.order = Number(b.order);
  const item = await db.package.update({ where: { id: params.id }, data });
  return json({ item });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  await db.package.delete({ where: { id: params.id } });
  return json({ ok: true });
}
