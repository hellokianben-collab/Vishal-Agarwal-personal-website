import { db } from "@/lib/db";
import { getAllSettings } from "@/lib/settings";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/sections/about";
import { AchievementsSection } from "@/components/sections/achievements";
import { GoalsSection } from "@/components/sections/goals";
import { PackagesSection } from "@/components/sections/packages";
import { VideosSection } from "@/components/sections/videos";
import { ContactSection } from "@/components/sections/contact";
import type {
  AchievementDTO,
  GoalDTO,
  PackageDTO,
  VideoDTO,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, achievements, goals, packages, videos] = await Promise.all([
    getAllSettings(),
    db.achievement.findMany({
      where: { visible: true },
      orderBy: [{ pinned: "desc" }, { order: "asc" }, { date: "desc" }],
    }),
    db.goal.findMany({
      where: { visible: true },
      orderBy: { order: "asc" },
      include: { tasks: { orderBy: { order: "asc" } } },
    }),
    db.package.findMany({
      where: { visible: true },
      orderBy: [{ order: "asc" }],
    }),
    db.video.findMany({
      where: { visible: true },
      orderBy: { order: "asc" },
    }),
  ]);

  const achievementDTOs: AchievementDTO[] = achievements.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    mediaUrl: a.mediaUrl,
    mediaType: a.mediaType,
    category: a.category,
    date: a.date.toISOString(),
    visible: a.visible,
    pinned: a.pinned,
  }));

  const goalDTOs: GoalDTO[] = goals.map((g) => ({
    id: g.id,
    title: g.title,
    body: g.body,
    targetAt: g.targetAt ? g.targetAt.toISOString() : null,
    visible: g.visible,
    tasks: g.tasks.map((t) => ({ id: t.id, title: t.title, done: t.done })),
  }));

  const packageDTOs: PackageDTO[] = packages.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    description: p.description,
    features: p.features,
    price: p.price,
    currency: p.currency,
    durationMins: p.durationMins,
    popular: p.popular,
    visible: p.visible,
  }));

  const videoDTOs: VideoDTO[] = videos.map((v) => ({
    id: v.id,
    title: v.title,
    url: v.url,
    thumbnail: v.thumbnail,
    visible: v.visible,
  }));

  const name = settings.profileName || "Vishal Agarwal";

  const stats = [
    { value: `${achievementDTOs.length}+`, label: "Milestones" },
    { value: `${goalDTOs.length}`, label: "Active Goals" },
    { value: `${packageDTOs.length}`, label: "Programs" },
  ];

  return (
    <>
      <Navbar name={name} />
      <main>
        <Hero
          badge={settings.heroBadge}
          title1={settings.heroTitle1}
          title2={settings.heroTitle2}
          subtitle={settings.heroSubtitle}
          modelUrl={settings.modelGlbUrl || undefined}
          photoUrl={settings.profilePhotoUrl || undefined}
          name={name}
        />
        <AboutSection
          name={name}
          tagline={settings.profileTagline}
          bio={settings.bio}
          photoUrl={settings.profilePhotoUrl || undefined}
          stats={stats}
        />
        <AchievementsSection items={achievementDTOs} />
        <GoalsSection items={goalDTOs} />
        <PackagesSection items={packageDTOs} />
        <VideosSection items={videoDTOs} />
        <ContactSection
          name={name}
          socials={{
            facebookPage: settings.socialFacebookPage,
            facebookPersonal: settings.socialFacebookPersonal,
            instagram: settings.socialInstagram,
            instagramPersonal: settings.socialInstagramPersonal,
            youtube: settings.socialYoutube,
            email: settings.contactEmail,
            whatsapp: settings.contactWhatsapp,
          }}
        />
      </main>
      <Footer name={name} tagline={settings.profileTagline} />
    </>
  );
}
