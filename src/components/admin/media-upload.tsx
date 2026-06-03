"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fileToDataUri, sendJSON } from "@/lib/admin-client";

export function MediaUpload({
  value,
  onChange,
  accept = "image/*",
  folder = "vishal-web",
  label = "Upload",
  previewKind = "image",
}: {
  value?: string;
  onChange: (url: string, resourceType?: string) => void;
  accept?: string;
  folder?: string;
  label?: string;
  previewKind?: "image" | "video" | "file";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // ~18MB guard (base64 inflates payloads).
    if (file.size > 18 * 1024 * 1024) {
      toast.error("File too large. Keep it under 18MB.");
      return;
    }
    setLoading(true);
    try {
      const dataUri = await fileToDataUri(file);
      const data = await sendJSON<{ url: string; resourceType: string }>(
        "/api/admin/upload",
        { dataUri, folder },
      );
      onChange(data.url, data.resourceType);
      toast.success("Uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {label}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            className="gap-1 text-destructive"
          >
            <X className="h-4 w-4" /> Remove
          </Button>
        ) : null}
      </div>

      {value && previewKind === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="preview"
          className="h-24 w-auto rounded-lg border border-white/10 object-cover"
        />
      ) : null}
      {value && previewKind === "video" ? (
        <video
          src={value}
          className="h-24 rounded-lg border border-white/10"
          muted
        />
      ) : null}
      {value && previewKind === "file" ? (
        <p className="truncate text-xs text-muted-foreground">{value}</p>
      ) : null}
    </div>
  );
}
