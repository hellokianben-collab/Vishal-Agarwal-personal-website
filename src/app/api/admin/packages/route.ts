import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.package.findMany({
    orderBy: [{ category: "asc" }, { order: "asc" }],
  });
  return json({ items });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.name?.trim()) return json({ error: "Name is required" }, 400);
  const item = await db.package.create({
    data: {
      name: String(b.name).trim(),
      category: b.category === "mentorship" ? "mentorship" : "consultancy",
      description: b.description || null,
      features: b.features || null,
      price: Number(b.price) || 0,
      currency: b.currency || "BDT",
      durationMins: Number(b.durationMins) || 60,
      popular: b.popular ?? false,
      visible: b.visible ?? true,
      order: Number(b.order) || 0,
    },
  });
  return json({ item });
}
