import { db } from "@/lib/db";

// Public-safe defaults used when a setting row doesn't exist yet.
export const SETTING_DEFAULTS: Record<string, string> = {
  profileName: "Vishal Agarwal",
  profileTagline: "Business Mentor & Consultant",
  heroBadge: "Vishal Agarwal · Global",
  heroTitle1: "Build the Business",
  heroTitle2: "You Were Born to Lead",
  heroSubtitle:
    "Practical 1:1 mentorship and high-leverage consultancy for founders ready to scale with clarity.",
  bio: "",
  profilePhotoUrl: "",
  modelGlbUrl: "",
  currency: "BDT",
  bkashNumber: "",
  bkashType: "personal",
  bkashInstructions: "",
  contactEmail: "vishalagarwalglobal@gmail.com",
  contactWhatsapp: "",
  socialFacebookPage: "https://www.facebook.com/iamvishalagarwal",
  socialFacebookPersonal: "https://www.facebook.com/vishal.agarwal.9275",
  socialInstagram: "https://www.instagram.com/iamvishalagarwal",
  socialInstagramPersonal: "https://www.instagram.com/mvishal_agarwal",
  socialYoutube: "https://www.youtube.com/@iamvishalagarwal",
};

// Keys that must NEVER be sent to the public site (none right now, but
// keep the seam — e.g. internal notes could be added later).
const PRIVATE_KEYS = new Set<string>([]);

export type Settings = Record<string, string>;

export async function getAllSettings(): Promise<Settings> {
  const rows = await db.setting.findMany();
  const map: Settings = { ...SETTING_DEFAULTS };
  for (const row of rows) map[row.key] = row.value;
  return map;
}

export async function getPublicSettings(): Promise<Settings> {
  const all = await getAllSettings();
  const out: Settings = {};
  for (const [k, v] of Object.entries(all)) {
    if (!PRIVATE_KEYS.has(k)) out[k] = v;
  }
  return out;
}

export async function getSetting(key: string): Promise<string> {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? SETTING_DEFAULTS[key] ?? "";
}

export async function setSettings(values: Record<string, string>) {
  const entries = Object.entries(values);
  await Promise.all(
    entries.map(([key, value]) =>
      db.setting.upsert({
        where: { key },
        update: { value: String(value ?? "") },
        create: { key, value: String(value ?? "") },
      }),
    ),
  );
}
