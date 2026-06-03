"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Pin,
  PinOff,
  Loader2,
  Award,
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
import { MediaUpload } from "@/components/admin/media-upload";
import { jfetch, sendJSON, del } from "@/lib/admin-client";
import { formatDate } from "@/lib/format";
import type { AchievementDTO } from "@/lib/types";

type Editable = Partial<AchievementDTO> & { id?: string };

const EMPTY: Editable = {
  title: "",
  body: "",
  category: "",
  mediaUrl: "",
  mediaType: "",
  visible: true,
  pinned: false,
  date: new Date().toISOString(),
};

export function AchievementsManager() {
  const [items, setItems] = useState<AchievementDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Editable>(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: AchievementDTO[] }>(
        "/api/admin/achievements",
      );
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

  function openNew() {
    setDraft({ ...EMPTY, date: new Date().toISOString() });
    setOpen(true);
  }
  function openEdit(a: AchievementDTO) {
    setDraft({ ...a });
    setOpen(true);
  }

  async function save() {
    if (!draft.title?.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      if (draft.id) {
        await sendJSON(`/api/admin/achievements/${draft.id}`, draft, "PATCH");
      } else {
        await sendJSON("/api/admin/achievements", draft, "POST");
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

  async function toggle(a: AchievementDTO, field: "visible" | "pinned") {
    // optimistic
    setItems((prev) =>
      prev.map((x) => (x.id === a.id ? { ...x, [field]: !x[field] } : x)),
    );
    try {
      await sendJSON(
        `/api/admin/achievements/${a.id}`,
        { [field]: !a[field] },
        "PATCH",
      );
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  async function remove(a: AchievementDTO) {
    if (!confirm(`Delete "${a.title}"? This cannot be undone.`)) return;
    try {
      await del(`/api/admin/achievements/${a.id}`);
      setItems((prev) => prev.filter((x) => x.id !== a.id));
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Achievements & Work</h2>
          <p className="text-sm text-muted-foreground">
            Use the eye button on each card to show/hide it on your site.
          </p>
        </div>
        <Button onClick={openNew} className="gap-1">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState onAdd={openNew} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((a) => (
            <div
              key={a.id}
              className={`relative flex flex-col gap-3 rounded-2xl border bg-card p-4 ${
                a.visible ? "border-white/10" : "border-dashed border-white/15 opacity-60"
              }`}
            >
              {/* top-right controls */}
              <div className="absolute right-3 top-3 flex items-center gap-1">
                <IconToggle
                  active={a.visible}
                  onClick={() => toggle(a, "visible")}
                  on={<Eye className="h-4 w-4" />}
                  off={<EyeOff className="h-4 w-4" />}
                  title={a.visible ? "Visible — click to hide" : "Hidden — click to show"}
                />
                <IconToggle
                  active={a.pinned}
                  onClick={() => toggle(a, "pinned")}
                  on={<Pin className="h-4 w-4" />}
                  off={<PinOff className="h-4 w-4" />}
                  title={a.pinned ? "Pinned" : "Pin to top"}
                />
              </div>

              {a.mediaUrl ? (
                a.mediaType === "video" ? (
                  <video
                    src={a.mediaUrl}
                    className="aspect-video w-full rounded-lg border border-white/10 object-cover"
                    muted
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.mediaUrl}
                    alt={a.title}
                    className="aspect-video w-full rounded-lg border border-white/10 object-cover"
                  />
                )
              ) : (
                <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-muted-foreground">
                  <Award className="h-6 w-6" />
                </div>
              )}

              <div className="pr-16">
                {a.category ? (
                  <Badge variant="outline" className="mb-1">
                    {a.category}
                  </Badge>
                ) : null}
                <h3 className="font-semibold leading-snug">{a.title}</h3>
                {a.body ? (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {a.body}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-muted-foreground/60">
                  {formatDate(a.date)}
                </p>
              </div>

              <div className="mt-auto flex gap-2 border-t border-white/5 pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(a)}
                  className="gap-1"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(a)}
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
            <DialogTitle>
              {draft.id ? "Edit achievement" : "New achievement"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                value={draft.title || ""}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Featured in Forbes"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Input
                  value={draft.category || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value })
                  }
                  placeholder="Award / Milestone / Press"
                />
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={(draft.date || "").slice(0, 10)}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      date: new Date(e.target.value).toISOString(),
                    })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={draft.body || ""}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                placeholder="Tell the story behind it."
              />
            </div>
            <div>
              <Label>Photo or video</Label>
              <MediaUpload
                value={draft.mediaUrl || ""}
                accept="image/*,video/*"
                folder="achievements"
                previewKind={draft.mediaType === "video" ? "video" : "image"}
                onChange={(url, resourceType) =>
                  setDraft({
                    ...draft,
                    mediaUrl: url,
                    mediaType:
                      resourceType === "video" ? "video" : url ? "image" : "",
                  })
                }
              />
            </div>
            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={!!draft.visible}
                  onCheckedChange={(v) => setDraft({ ...draft, visible: v })}
                />
                Visible on site
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={!!draft.pinned}
                  onCheckedChange={(v) => setDraft({ ...draft, pinned: v })}
                />
                Pinned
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

export function IconToggle({
  active,
  onClick,
  on,
  off,
  title,
}: {
  active: boolean;
  onClick: () => void;
  on: React.ReactNode;
  off: React.ReactNode;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
        active
          ? "border-primary/40 bg-primary/15 text-primary"
          : "border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground"
      }`}
    >
      {active ? on : off}
    </button>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center">
      <Award className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
      <p className="text-muted-foreground">No achievements yet.</p>
      <Button onClick={onAdd} className="mt-4 gap-1">
        <Plus className="h-4 w-4" /> Add your first
      </Button>
    </div>
  );
}
