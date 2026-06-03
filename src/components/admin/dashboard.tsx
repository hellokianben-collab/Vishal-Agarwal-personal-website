"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Target,
  Package as PackageIcon,
  CalendarCheck,
  Clock,
  Video,
  Settings as SettingsIcon,
  KeyRound,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { sendJSON } from "@/lib/admin-client";
import { AchievementsManager } from "@/components/admin/achievements-manager";
import { GoalsManager } from "@/components/admin/goals-manager";
import { PackagesManager } from "@/components/admin/packages-manager";
import { BookingsManager } from "@/components/admin/bookings-manager";
import { AvailabilityManager } from "@/components/admin/availability-manager";
import { VideosManager } from "@/components/admin/videos-manager";
import { SettingsManager } from "@/components/admin/settings-manager";
import { AccountManager } from "@/components/admin/account-manager";

const TABS = [
  { key: "achievements", label: "Achievements", icon: Award },
  { key: "goals", label: "Goals", icon: Target },
  { key: "packages", label: "Packages", icon: PackageIcon },
  { key: "bookings", label: "Bookings", icon: CalendarCheck },
  { key: "availability", label: "Availability", icon: Clock },
  { key: "videos", label: "Videos", icon: Video },
  { key: "settings", label: "Settings", icon: SettingsIcon },
  { key: "account", label: "Account", icon: KeyRound },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function Dashboard({ adminName }: { adminName: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("achievements");

  async function logout() {
    await sendJSON("/api/auth/logout", {});
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/90 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold">
              Admin
              <span className="text-primary">.</span>
            </span>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Signed in as {adminName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <a href="/" target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" /> View site
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1"
            >
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:px-6">
        {/* side nav */}
        <nav className="flex gap-1 overflow-x-auto md:w-56 md:flex-col md:overflow-visible">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  tab === t.key
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* content */}
        <main className="min-w-0 flex-1">
          {tab === "achievements" && <AchievementsManager />}
          {tab === "goals" && <GoalsManager />}
          {tab === "packages" && <PackagesManager />}
          {tab === "bookings" && <BookingsManager />}
          {tab === "availability" && <AvailabilityManager />}
          {tab === "videos" && <VideosManager />}
          {tab === "settings" && <SettingsManager />}
          {tab === "account" && <AccountManager />}
        </main>
      </div>
    </div>
  );
}
