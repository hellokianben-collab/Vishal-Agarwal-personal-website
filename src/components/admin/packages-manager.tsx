"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { IconToggle } from "@/components/admin/achievements-manager";
import { jfetch, sendJSON, del } from "@/lib/admin-client";
import { formatMoney } from "@/lib/utils";
import type { PackageDTO } from "@/lib/types";

type Editable = Partial<PackageDTO> & { id?: string };

const EMPTY: Editable = {
  name: "",
  category: "consultancy",
  description: "",
  features: "",
  price: 1000,
  currency: "BDT",
  durationMins: 60,
  popular: false,
  visible: true,
};

export function PackagesManager() {
  const [items, setItems] = useState<PackageDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Editable>(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: PackageDTO[] }>("/api/admin/packages");
      setItems(d.items);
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
    if (!draft.name?.trim()) {
      toast.error("Name required");
      return;
    }
    setSaving(true);
    try {
      if (draft.id) {
        await sendJSON(`/api/admin/packages/${draft.id}`, draft, "PATCH");
      } else {
        await sendJSON("/api/admin/packages", draft, "POST");
      }
      toast.success("Saved");
      setOpen(false);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(p: PackageDTO, field: "visible" | "popular") {
    setItems((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, [field]: !x[field] } : x)),
    );
    try {
      await sendJSON(`/api/admin/packages/${p.id}`, { [field]: !p[field] }, "PATCH");
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  async function remove(p: PackageDTO) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await del(`/api/admin/packages/${p.id}`);
      setItems((prev) => prev.filter((x) => x.id !== p.id));
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Packages & Pricing</h2>
          <p className="text-sm text-muted-foreground">
            Your mentorship and consultancy offers.
          </p>
        </div>
        <Button
          onClick={() => {
            setDraft({ ...EMPTY });
            setOpen(true);
          }}
          className="gap-1"
        >
          <Plus className="h-4 w-4" /> Add package
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className={`relative rounded-2xl border bg-card p-5 ${
                p.visible ? "border-white/10" : "border-dashed border-white/15 opacity-60"
              }`}
            >
              <div className="absolute right-3 top-3 flex gap-1">
                <IconToggle
                  active={p.visible}
                  onClick={() => toggle(p, "visible")}
                  on={<Eye className="h-4 w-4" />}
                  off={<EyeOff className="h-4 w-4" />}
                  title={p.visible ? "Visible" : "Hidden"}
                />
                <IconToggle
                  active={p.popular}
                  onClick={() => toggle(p, "popular")}
                  on={<Star className="h-4 w-4 fill-primary" />}
                  off={<Star className="h-4 w-4" />}
                  title={p.popular ? "Marked popular" : "Mark popular"}
                />
              </div>

              <Badge variant="outline" className="mb-2 capitalize">
                {p.category}
              </Badge>
              <h3 className="pr-16 font-semibold">{p.name}</h3>
              <div className="mt-1 text-2xl font-bold text-gradient-gold">
                {formatMoney(p.price, p.currency)}
              </div>
              <div className="text-xs text-muted-foreground">
                {p.durationMins} min
              </div>
              {p.description ? (
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {p.description}
                </p>
              ) : null}

              <div className="mt-3 flex gap-2 border-t border-white/5 pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDraft({ ...p });
                    setOpen(true);
                  }}
                  className="gap-1"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(p)}
                  className="gap-1 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{draft.id ? "Edit package" : "New package"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Name</Label>
                <Input
                  value={draft.name || ""}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div>
                <Label>Category</Label>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background/60 px-3 text-sm"
                >
                  <option value="consultancy">Consultancy</option>
                  <option value="mentorship">Mentorship</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Price</Label>
                <Input
                  type="number"
                  value={draft.price ?? 0}
                  onChange={(e) =>
                    setDraft({ ...draft, price: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Currency</Label>
                <Input
                  value={draft.currency || "BDT"}
                  onChange={(e) =>
                    setDraft({ ...draft, currency: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Minutes</Label>
                <Input
                  type="number"
                  value={draft.durationMins ?? 60}
                  onChange={(e) =>
                    setDraft({ ...draft, durationMins: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={draft.description || ""}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Features (one per line)</Label>
              <Textarea
                value={draft.features || ""}
                onChange={(e) =>
                  setDraft({ ...draft, features: e.target.value })
                }
                placeholder={"60-minute call\nAction plan\nFollow-up support"}
              />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={!!draft.visible}
                  onCheckedChange={(v) => setDraft({ ...draft, visible: v })}
                />
                Visible
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={!!draft.popular}
                  onCheckedChange={(v) => setDraft({ ...draft, popular: v })}
                />
                Popular
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="gap-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
