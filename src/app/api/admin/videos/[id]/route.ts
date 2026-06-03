import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const k of ["title", "url", "thumbnail"]) {
    if (k in b) data[k] = b[k];
  }
  if ("visible" in b) data.visible = Boolean(b.visible);
  if ("order" in b) data.order = Number(b.order);
  const item = await db.video.update({ where: { id: params.id }, data });
  return json({ item });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  await db.video.delete({ where: { id: params.id } });
  return json({ ok: true });
}
