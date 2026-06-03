import { getAllSettings, setSettings } from "@/lib/settings";
import { json, requireAdmin, unauthorized } from "@/lib/api";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const settings = await getAllSettings();
  return json({ settings });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const b = await req.json();
  if (!b || typeof b !== "object") return json({ error: "Invalid body" }, 400);
  // Only persist string-ish values.
  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(b)) {
    if (v === null || v === undefined) continue;
    values[k] = String(v);
  }
  await setSettings(values);
  const settings = await getAllSettings();
  return json({ settings });
}
