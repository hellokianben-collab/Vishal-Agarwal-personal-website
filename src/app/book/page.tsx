import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { getAllSettings } from "@/lib/settings";
import { isBkashPgwConfigured } from "@/lib/bkash";
import { BookingFlow } from "@/components/booking/booking-flow";
import type { PackageDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const [settings, packages] = await Promise.all([
    getAllSettings(),
    db.package.findMany({
      where: { visible: true },
      orderBy: [{ order: "asc" }],
    }),
  ]);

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

  const name = settings.profileName || "Vishal Agarwal";

  return (
    <div className="min-h-screen bg-[#030303]">
      <header className="border-b border-white/10">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold text-white">
            {name.split(" ")[0]}
            <span className="text-primary">.</span>
          </Link>
          <Link
            href="/"
            className="text-sm text-white/60 hover:text-white"
          >
            ← Back to site
          </Link>
        </div>
      </header>

      <Suspense fallback={<div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading…</div>}>
        <BookingFlow
          packages={packageDTOs}
          name={name}
          bkash={{
            number: settings.bkashNumber || "",
            type: settings.bkashType || "personal",
            instructions: settings.bkashInstructions || "",
          }}
          contact={{
            email: settings.contactEmail || "",
            whatsapp: settings.contactWhatsapp || "",
          }}
          pgwEnabled={isBkashPgwConfigured()}
        />
      </Suspense>
    </div>
  );
}
