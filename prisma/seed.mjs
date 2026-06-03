// Idempotent seed: runs on every Railway deploy.
// - Ensures the admin account exists (creates from env on first run).
// - Seeds default site settings (social links, hero text, etc.) if missing.
// - Seeds sample packages / achievements / goals only when those tables are empty.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "@#VishalGlobal@#0407";

const DEFAULT_SETTINGS = {
  profileName: "Vishal Agarwal",
  profileTagline: "Business Mentor & Consultant",
  heroBadge: "Vishal Agarwal · Global",
  heroTitle1: "Build the Business",
  heroTitle2: "You Were Born to Lead",
  heroSubtitle:
    "Practical 1:1 mentorship and high-leverage consultancy for founders and entrepreneurs ready to scale with clarity.",
  bio: "I'm Vishal Agarwal — entrepreneur, mentor, and consultant. I help ambitious founders turn scattered effort into focused, profitable growth. Over the years I've built, advised, and scaled ventures, and now I work directly with a small number of serious people who want a real edge.",
  profilePhotoUrl: "",
  modelGlbUrl: "",
  currency: "BDT",
  bkashNumber: "",
  bkashType: "personal", // personal | agent | merchant
  bkashInstructions:
    "Open Bkash > Send Money to the number above > enter the exact amount > copy the TrxID and paste it below. Your booking is confirmed once Vishal verifies the payment.",
  contactEmail: "vishalagarwalglobal@gmail.com",
  contactWhatsapp: "",
  socialFacebookPage: "https://www.facebook.com/iamvishalagarwal",
  socialFacebookPersonal: "https://www.facebook.com/vishal.agarwal.9275",
  socialInstagram: "https://www.instagram.com/iamvishalagarwal",
  socialInstagramPersonal: "https://www.instagram.com/mvishal_agarwal",
  socialYoutube: "https://www.youtube.com/@iamvishalagarwal",
};

async function ensureAdmin() {
  const existing = await db.admin.findUnique({
    where: { username: ADMIN_USERNAME },
  });
  if (!existing) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.admin.create({
      data: { username: ADMIN_USERNAME, passwordHash },
    });
    console.log(`[seed] created admin "${ADMIN_USERNAME}"`);
  } else {
    console.log(`[seed] admin "${ADMIN_USERNAME}" already exists — left unchanged`);
  }
}

async function ensureSettings() {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const found = await db.setting.findUnique({ where: { key } });
    if (!found) {
      await db.setting.create({ data: { key, value } });
    }
  }
  console.log("[seed] settings ensured");
}

async function seedPackages() {
  const count = await db.package.count();
  if (count > 0) return;
  await db.package.createMany({
    data: [
      {
        name: "Discovery Call",
        category: "consultancy",
        description:
          "A focused 30-minute call to diagnose your biggest bottleneck and map the fastest path forward.",
        features: "30-minute 1:1 call\nLive problem diagnosis\nClear next-step action plan",
        price: 1500,
        durationMins: 30,
        order: 1,
      },
      {
        name: "Deep-Dive Business Audit",
        category: "consultancy",
        description:
          "A full 90-minute working session reviewing your model, offers, and growth levers with a written summary.",
        features:
          "90-minute strategy session\nFull funnel & offer review\nWritten action summary\n7-day follow-up support",
        price: 6000,
        durationMins: 90,
        popular: true,
        order: 2,
      },
      {
        name: "1:1 Mentorship — Monthly",
        category: "mentorship",
        description:
          "Ongoing private mentorship: weekly calls, direct messaging access, and accountability to keep you executing.",
        features:
          "4 calls per month\nDirect chat access\nWeekly accountability\nResource library",
        price: 20000,
        durationMins: 60,
        popular: true,
        order: 1,
      },
      {
        name: "Group Mentorship",
        category: "mentorship",
        description:
          "Join a small cohort of driven founders for live group coaching and peer accountability.",
        features:
          "2 group calls per month\nPeer community\nQ&A and hot seats\nMonthly challenges",
        price: 7000,
        durationMins: 90,
        order: 2,
      },
    ],
  });
  console.log("[seed] sample packages created");
}

async function seedAchievements() {
  const count = await db.achievement.count();
  if (count > 0) return;
  await db.achievement.createMany({
    data: [
      {
        title: "Welcome — edit me from the Admin Panel",
        body: "This is a sample achievement. Log in at /admin to delete this, upload your real awards and milestones, and toggle each one public or private using the eye button in its top-right corner.",
        category: "Milestone",
        order: 1,
      },
      {
        title: "Mentored 100+ founders",
        body: "A sample work-record card. Replace with your real numbers, press features, awards, and photos.",
        category: "Milestone",
        order: 2,
      },
    ],
  });
  console.log("[seed] sample achievements created");
}

async function seedGoals() {
  const count = await db.goal.count();
  if (count > 0) return;
  await db.goal.create({
    data: {
      title: "2026 Goal — Mentor 500 founders",
      body: "Sample goal. Add your own current goals and check off tasks to move the progress bar. Toggle visibility with the eye button.",
      order: 1,
      tasks: {
        create: [
          { title: "Launch this website", done: true, order: 1 },
          { title: "Open mentorship enrollment", done: false, order: 2 },
          { title: "Publish 50 free lessons", done: false, order: 3 },
        ],
      },
    },
  });
  console.log("[seed] sample goal created");
}

async function main() {
  await ensureAdmin();
  await ensureSettings();
  await seedPackages();
  await seedAchievements();
  await seedGoals();
}

main()
  .then(() => console.log("[seed] done"))
  .catch((e) => {
    console.error("[seed] failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
