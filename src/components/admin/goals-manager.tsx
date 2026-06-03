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
  Target,
  Check,
  X,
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
import { goalProgress } from "@/lib/format";
import type { GoalDTO } from "@/lib/types";

type Editable = Partial<GoalDTO> & { id?: string };

export function GoalsManager() {
  const [items, setItems] = useState<GoalDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Editable>({ title: "", body: "", visible: true });
  const [saving, setSaving] = useState(false);
  const [newTask, setNewTask] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: GoalDTO[] }>("/api/admin/goals");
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

  async function saveGoal() {
    if (!draft.title?.trim()) {
      toast.error("Title required");
      return;
    }
    setSaving(true);
    try {
      if (draft.id) {
        await sendJSON(`/api/admin/goals/${draft.id}`, draft, "PATCH");
      } else {
        await sendJSON("/api/admin/goals", draft, "POST");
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

  async function toggleVisible(g: GoalDTO) {
    setItems((prev) =>
      prev.map((x) => (x.id === g.id ? { ...x, visible: !x.visible } : x)),
    );
    try {
      await sendJSON(`/api/admin/goals/${g.id}`, { visible: !g.visible }, "PATCH");
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  async function removeGoal(g: GoalDTO) {
    if (!confirm(`Delete goal "${g.title}"?`)) return;
    try {
      await del(`/api/admin/goals/${g.id}`);
      setItems((prev) => prev.filter((x) => x.id !== g.id));
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function addTask(g: GoalDTO) {
    const title = (newTask[g.id] || "").trim();
    if (!title) return;
    try {
      const d = await sendJSON<{ task: GoalDTO["tasks"][number] }>(
        `/api/admin/goals/${g.id}/tasks`,
        { title },
      );
      setItems((prev) =>
        prev.map((x) =>
          x.id === g.id ? { ...x, tasks: [...x.tasks, d.task] } : x,
        ),
      );
      setNewTask((s) => ({ ...s, [g.id]: "" }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function toggleTask(g: GoalDTO, taskId: string, done: boolean) {
    setItems((prev) =>
      prev.map((x) =>
        x.id === g.id
          ? {
              ...x,
              tasks: x.tasks.map((t) =>
                t.id === taskId ? { ...t, done } : t,
              ),
            }
          : x,
      ),
    );
    try {
      await sendJSON(`/api/admin/tasks/${taskId}`, { done }, "PATCH");
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  async function removeTask(g: GoalDTO, taskId: string) {
    setItems((prev) =>
      prev.map((x) =>
        x.id === g.id
          ? { ...x, tasks: x.tasks.filter((t) => t.id !== taskId) }
          : x,
      ),
    );
    try {
      await del(`/api/admin/tasks/${taskId}`);
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Goals</h2>
          <p className="text-sm text-muted-foreground">
            Track progress by ticking tasks. Eye button controls visibility.
          </p>
        </div>
        <Button
          onClick={() => {
            setDraft({ title: "", body: "", visible: true });
            setOpen(true);
          }}
          className="gap-1"
        >
          <Plus className="h-4 w-4" /> Add goal
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-muted-foreground">
          <Target className="mx-auto mb-3 h-8 w-8" />
          No goals yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((g) => {
            const progress = goalProgress(g.tasks);
            return (
              <div
                key={g.id}
                className={`relative rounded-2xl border bg-card p-5 ${
                  g.visible ? "border-white/10" : "border-dashed border-white/15 opacity-60"
                }`}
              >
                <div className="absolute right-3 top-3">
                  <IconToggle
                    active={g.visible}
                    onClick={() => toggleVisible(g)}
                    on={<Eye className="h-4 w-4" />}
                    off={<EyeOff className="h-4 w-4" />}
                    title={g.visible ? "Visible — click to hide" : "Hidden"}
                  />
                </div>

                <div className="pr-12">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{g.title}</h3>
                    <Badge variant={progress === 100 ? "success" : "default"}>
                      {progress}%
                    </Badge>
                  </div>
                  {g.body ? (
                    <p className="mt-1 text-sm text-muted-foreground">{g.body}</p>
                  ) : null}
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <ul className="mt-4 space-y-1.5">
                  {g.tasks.map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <button
                        onClick={() => toggleTask(g, t.id, !t.done)}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          t.done
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-white/25 hover:border-primary"
                        }`}
                      >
                        {t.done ? <Check className="h-3 w-3" /> : null}
                      </button>
                      <span
                        className={
                          t.done
                            ? "flex-1 text-muted-foreground line-through"
                            : "flex-1"
                        }
                      >
                        {t.title}
                      </span>
                      <button
                        onClick={() => removeTask(g, t.id)}
                        className="text-muted-foreground/50 hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex gap-2">
                  <Input
                    value={newTask[g.id] || ""}
                    onChange={(e) =>
                      setNewTask((s) => ({ ...s, [g.id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === "Enter" && addTask(g)}
                    placeholder="Add a task…"
                    className="h-9"
                  />
                  <Button size="sm" variant="outline" onClick={() => addTask(g)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-3 flex gap-2 border-t border-white/5 pt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDraft({ ...g });
                      setOpen(true);
                    }}
                    className="gap-1"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeGoal(g)}
                    className="gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{draft.id ? "Edit goal" : "New goal"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                value={draft.title || ""}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Reach 10k YouTube subscribers"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={draft.body || ""}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              />
            </div>
            <div>
              <Label>Target date (optional)</Label>
              <Input
                type="date"
                value={(draft.targetAt || "").slice(0, 10)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    targetAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={!!draft.visible}
                onCheckedChange={(v) => setDraft({ ...draft, visible: v })}
              />
              Visible on site
            </label>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveGoal} disabled={saving} className="gap-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
