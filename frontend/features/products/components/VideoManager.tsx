"use client";

import { useRef, useState } from "react";
import { Loader2, Play, Trash2, Video } from "lucide-react";

import { ApiError } from "@/lib/api";
import { deleteProductVideo, uploadProductVideo } from "../api/products.api";
import { ProductVideo } from "../types/product.types";

// Must match the server's limits (middlewares/upload.ts and the per-product
// cap in products.service.ts) — checked here first so a too-big file is
// refused straight away instead of after a long upload.
const MAX_VIDEO_MB = 50;
const MAX_VIDEOS = 5;
const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

interface VideoManagerProps {
  productId: string;
  videos: ProductVideo[];
  onChange: (videos: ProductVideo[]) => void;
}

export default function VideoManager({
  productId,
  videos,
  onChange,
}: VideoManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const atLimit = videos.length >= MAX_VIDEOS;

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose an MP4, WEBM or MOV video.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(
        `That video is ${(file.size / 1024 / 1024).toFixed(0)} MB — the limit is ${MAX_VIDEO_MB} MB. Try a shorter clip or compress it first.`
      );
      e.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const res = await uploadProductVideo(productId, file);
      onChange([...videos, res.data.video]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm("Delete this video? This cannot be undone.")) return;

    setError(null);
    try {
      await deleteProductVideo(productId, videoId);
      onChange(videos.filter((v) => v.id !== videoId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete video");
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {videos.map((video) => (
          <div
            key={video.id}
            className="group relative h-24 w-32 overflow-hidden rounded-xl border border-ink-200 bg-black"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.posterUrl}
              alt=""
              className="h-full w-full object-cover opacity-90"
            />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white">
                <Play className="h-4 w-4 fill-current" />
              </span>
            </span>
            <button
              type="button"
              onClick={() => handleDelete(video.id)}
              aria-label="Delete video"
              className="absolute inset-0 flex items-center justify-center bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || atLimit}
          className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink-300 px-2 text-center text-ink-400 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Video className="h-5 w-5" />
          )}
          <span className="text-xs">
            {uploading ? "Uploading… keep this page open" : atLimit ? "Limit reached" : "Add video"}
          </span>
        </button>
      </div>

      <p className="text-xs text-ink-400">
        MP4, WEBM or MOV, up to {MAX_VIDEO_MB} MB each, up to {MAX_VIDEOS} per
        product. Short clips (under a minute) load fastest for customers.
        Videos appear in the product page gallery next to the photos.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        onChange={handleFileSelected}
        className="hidden"
      />
    </div>
  );
}
