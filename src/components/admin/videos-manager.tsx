"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Eye, EyeOff, Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IconToggle } from "@/components/admin/achievements-manager";
import { MediaUpload } from "@/components/admin/media-upload";
import { jfetch, sendJSON, del } from "@/lib/admin-client";
import { youtubeThumb } from "@/lib/format";
import type { VideoDTO } from "@/lib/types";

export function VideosManager() {
  const [items, setItems] = useState<VideoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const d = await jfetch<{ items: VideoDTO[] }>("/api/admin/videos");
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

  async function add() {
    if (!url.trim()) {
      toast.error("Paste a YouTube link or upload a video");
      return;
    }
    setAdding(true);
    try {
      await sendJSON("/api/admin/videos", { title, url });
      toast.success("Added");
      setTitle("");
      setUrl("");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setAdding(false);
    }
  }

  async function toggle(v: VideoDTO) {
    setItems((prev) =>
      prev.map((x) => (x.id === v.id ? { ...x, visible: !x.visible } : x)),
    );
    try {
      await sendJSON(`/api/admin/videos/${v.id}`, { visible: !v.visible }, "PATCH");
    } catch (e) {
      toast.error((e as Error).message);
      load();
    }
  }

  async function remove(v: VideoDTO) {
    if (!confirm("Delete this video?")) return;
    try {
      await del(`/api/admin/videos/${v.id}`);
      setItems((prev) => prev.filter((x) => x.id !== v.id));
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-xl font-bold">Videos</h2>
        <p className="text-sm text-muted-foreground">
          Paste YouTube links or upload video files for the bottom section.
        </p>
      </div>

      <div className="mb-6 space-y-3 rounded-2xl border border-white/10 bg-card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video title"
            />
          </div>
          <div>
            <Label>YouTube URL</Label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=…"
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <MediaUpload
            value={url.startsWith("http") && !url.includes("youtu") ? url : ""}
            accept="video/*"
            folder="videos"
            label="…or upload a video file"
            previewKind="video"
            onChange={(u) => setUrl(u)}
          />
          <Button onClick={add} disabled={adding} className="gap-1">
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add video
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-muted-foreground">
          <Video className="mx-auto mb-3 h-8 w-8" />
          No videos yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => {
            const thumb = youtubeThumb(v.url) || v.thumbnail;
            return (
              <div
                key={v.id}
                className={`relative rounded-2xl border bg-card p-3 ${
                  v.visible ? "border-white/10" : "border-dashed border-white/15 opacity-60"
                }`}
              >
                <div className="absolute right-5 top-5 z-10">
                  <IconToggle
                    active={v.visible}
                    onClick={() => toggle(v)}
                    on={<Eye className="h-4 w-4" />}
                    off={<EyeOff className="h-4 w-4" />}
                    title={v.visible ? "Visible" : "Hidden"}
                  />
                </div>
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={v.title}
                    className="aspect-video w-full rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-lg border border-white/10 bg-white/[0.02]">
                    <Video className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="mt-2 flex items-start justify-between gap-2">
                  <h3 className="line-clamp-1 text-sm font-medium">{v.title}</h3>
                  <button
                    onClick={() => remove(v)}
                    className="text-muted-foreground/60 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
