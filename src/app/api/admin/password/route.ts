import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  const b = await req.json();
  const currentPassword = String(b.currentPassword || "");
  const newPassword = String(b.newPassword || "");
  if (newPassword.length < 8) {
    return json({ error: "New password must be at least 8 characters" }, 400);
  }

  const admin = await db.admin.findUnique({
    where: { username: session.username },
  });
  if (!admin) return json({ error: "Admin not found" }, 404);

  const ok = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!ok) return json({ error: "Current password is incorrect" }, 400);

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await db.admin.update({
    where: { id: admin.id },
    data: { passwordHash },
  });
  return json({ ok: true });
}
