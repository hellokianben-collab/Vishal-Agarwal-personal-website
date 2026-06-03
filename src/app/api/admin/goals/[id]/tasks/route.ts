import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

// Add a task to a goal.
export async function POST(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.title?.trim()) return json({ error: "Task title required" }, 400);
  const count = await db.goalTask.count({ where: { goalId: params.id } });
  const task = await db.goalTask.create({
    data: {
      goalId: params.id,
      title: String(b.title).trim(),
      order: count,
    },
  });
  return json({ task });
}
