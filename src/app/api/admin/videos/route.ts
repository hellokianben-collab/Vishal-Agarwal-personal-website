import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const items = await db.video.findMany({ orderBy: { order: "asc" } });
  return json({ items });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.url?.trim()) return json({ error: "Video URL is required" }, 400);
  const count = await db.video.count();
  const item = await db.video.create({
    data: {
      title: b.title?.trim() || "Untitled video",
      url: String(b.url).trim(),
      thumbnail: b.thumbnail || null,
      visible: b.visible ?? true,
      order: count,
    },
  });
  return json({ item });
}
