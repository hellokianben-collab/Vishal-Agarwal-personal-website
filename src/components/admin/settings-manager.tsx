"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, User, Sparkles, Wallet, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaUpload } from "@/components/admin/media-upload";
import { jfetch } from "@/lib/admin-client";

type S = Record<string, string>;

function Field({
  label,
  k,
  s,
  set,
  placeholder,
  textarea,
}: {
  label: string;
  k: string;
  s: S;
  set: (k: string, v: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {textarea ? (
        <Textarea
          value={s[k] || ""}
          onChange={(e) => set(k, e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <Input
          value={s[k] || ""}
          onChange={(e) => set(k, e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

function Section({
  icon,
  title,
  desc,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          {icon}
        </span>
        <div>
          <h3 className="font-semibold">{title}</h3>
          {desc ? (
            <p className="text-xs text-muted-foreground">{desc}</p>
          ) : null}
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export function SettingsManager() {
  const [s, setS] = useState<S>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  function set(k: string, v: string) {
    setS((prev) => ({ ...prev, [k]: v }));
  }

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ settings: S }>("/api/admin/settings");
      setS(d.settings);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function save() {
    setSaving(true);
    try {
      await jfetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      toast.success("Settings saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Settings</h2>
          <p className="text-sm text-muted-foreground">
            Everything below updates your live site.
          </p>
        </div>
        <Button onClick={save} disabled={saving} className="gap-1">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save changes
        </Button>
      </div>

      <Section icon={<User className="h-4 w-4" />} title="Profile">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Name" k="profileName" s={s} set={set} />
          <Field label="Tagline" k="profileTagline" s={s} set={set} />
        </div>
        <Field label="Bio" k="bio" s={s} set={set} textarea />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Profile photo</Label>
            <MediaUpload
              value={s.profilePhotoUrl}
              folder="profile"
              accept="image/*"
              label="Upload photo"
              onChange={(url) => set("profilePhotoUrl", url)}
            />
          </div>
          <div>
            <Label>3D model (.glb)</Label>
            <MediaUpload
              value={s.modelGlbUrl}
              folder="models"
              accept=".glb,model/gltf-binary,application/octet-stream"
              label="Upload .glb"
              previewKind="file"
              onChange={(url) => set("modelGlbUrl", url)}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Make one from your photos at meshy.ai / lumalabs.ai, then upload
              the .glb. Leave empty to use the animated placeholder.
            </p>
          </div>
        </div>
      </Section>

      <Section
        icon={<Sparkles className="h-4 w-4" />}
        title="Hero / Headline"
        desc="The big text on top of the homepage."
      >
        <Field label="Badge" k="heroBadge" s={s} set={set} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Title line 1" k="heroTitle1" s={s} set={set} />
          <Field label="Title line 2 (gold)" k="heroTitle2" s={s} set={set} />
        </div>
        <Field label="Subtitle" k="heroSubtitle" s={s} set={set} textarea />
      </Section>

      <Section
        icon={<Wallet className="h-4 w-4" />}
        title="Payment (Bkash)"
        desc="Where clients send money for manual verification."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field
            label="Bkash number"
            k="bkashNumber"
            s={s}
            set={set}
            placeholder="01XXXXXXXXX"
          />
          <div>
            <Label>Account type</Label>
            <select
              value={s.bkashType || "personal"}
              onChange={(e) => set("bkashType", e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background/60 px-3 text-sm"
            >
              <option value="personal">Personal</option>
              <option value="agent">Agent</option>
              <option value="merchant">Merchant</option>
            </select>
          </div>
          <Field label="Currency" k="currency" s={s} set={set} placeholder="BDT" />
        </div>
        <Field
          label="Payment instructions"
          k="bkashInstructions"
          s={s}
          set={set}
          textarea
          placeholder="Send Money → this number → paste TrxID."
        />
      </Section>

      <Section
        icon={<Share2 className="h-4 w-4" />}
        title="Social & Contact"
        desc="Links shown across the site."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Facebook Page" k="socialFacebookPage" s={s} set={set} />
          <Field
            label="Facebook (Personal)"
            k="socialFacebookPersonal"
            s={s}
            set={set}
          />
          <Field label="Instagram" k="socialInstagram" s={s} set={set} />
          <Field
            label="Instagram (Personal)"
            k="socialInstagramPersonal"
            s={s}
            set={set}
          />
          <Field label="YouTube" k="socialYoutube" s={s} set={set} />
          <Field label="Contact email" k="contactEmail" s={s} set={set} />
          <Field
            label="WhatsApp number"
            k="contactWhatsapp"
            s={s}
            set={set}
            placeholder="8801XXXXXXXXX"
          />
        </div>
      </Section>

      <div className="flex justify-end">
        <Button onClick={save} disabled={saving} className="gap-1">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save changes
        </Button>
      </div>
    </div>
  );
}
