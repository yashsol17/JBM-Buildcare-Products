"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Play, Video, X } from "lucide-react";

import { Label } from "@/components/ui/label";

// These mirror the server's limits (middlewares/upload.ts and the per-product
// video cap in products.service.ts). Checking here means a file that would be
// refused is caught the moment it is chosen, not after the product is created.
export const MAX_IMAGE_MB = 5;
export const MAX_VIDEO_MB = 50;
export const MAX_VIDEOS = 5;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

interface NewProductMediaProps {
  photos: File[];
  videos: File[];
  onPhotosChange: (files: File[]) => void;
  onVideosChange: (files: File[]) => void;
  disabled?: boolean;
}

/** Preview URLs for chosen files, released again when the files change. */
function useObjectUrls(files: File[]): string[] {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(
    () => () => urls.forEach((u) => URL.revokeObjectURL(u)),
    [urls]
  );
  return urls;
}

/**
 * Photos and videos picked while creating a product. Nothing is uploaded here:
 * a product has to exist before it can own media, so the form uploads these
 * right after the product is created.
 */
export default function NewProductMedia({
  photos,
  videos,
  onPhotosChange,
  onVideosChange,
  disabled = false,
}: NewProductMediaProps) {
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const [problems, setProblems] = useState<string[]>([]);

  const photoUrls = useObjectUrls(photos);
  const videoUrls = useObjectUrls(videos);

  const addPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    e.target.value = "";
    const issues: string[] = [];
    const accepted: File[] = [];

    for (const file of chosen) {
      if (!IMAGE_TYPES.includes(file.type)) {
        issues.push(`${file.name}: only JPEG, PNG, WEBP or GIF photos are allowed.`);
      } else if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        issues.push(`${file.name}: over the ${MAX_IMAGE_MB} MB photo limit.`);
      } else {
        accepted.push(file);
      }
    }

    setProblems(issues);
    if (accepted.length) onPhotosChange([...photos, ...accepted]);
  };

  const addVideos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    e.target.value = "";
    const issues: string[] = [];
    const accepted: File[] = [];

    for (const file of chosen) {
      if (!VIDEO_TYPES.includes(file.type)) {
        issues.push(`${file.name}: only MP4, WEBM or MOV videos are allowed.`);
      } else if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
        issues.push(
          `${file.name}: ${(file.size / 1024 / 1024).toFixed(0)} MB is over the ${MAX_VIDEO_MB} MB video limit.`
        );
      } else if (videos.length + accepted.length >= MAX_VIDEOS) {
        issues.push(`${file.name}: a product can have at most ${MAX_VIDEOS} videos.`);
      } else {
        accepted.push(file);
      }
    }

    setProblems(issues);
    if (accepted.length) onVideosChange([...videos, ...accepted]);
  };

  const removePhoto = (index: number) =>
    onPhotosChange(photos.filter((_, i) => i !== index));
  const removeVideo = (index: number) =>
    onVideosChange(videos.filter((_, i) => i !== index));

  const removeButton = (onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-destructive disabled:opacity-50"
    >
      <X className="h-3.5 w-3.5" />
    </button>
  );

  return (
    <div className="space-y-4">
      {problems.length > 0 && (
        <ul className="space-y-1 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      <div className="space-y-2">
        <Label>Photos (optional)</Label>
        <div className="flex flex-wrap gap-3">
          {photos.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="relative h-24 w-24 overflow-hidden rounded-xl border border-ink-200 bg-ink-50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrls[index]} alt="" className="h-full w-full object-cover" />
              {index === 0 && (
                <span className="absolute bottom-0 left-0 right-0 bg-brand-solid py-0.5 text-center text-[10px] text-white">
                  Primary
                </span>
              )}
              {removeButton(() => removePhoto(index), `Remove ${file.name}`)}
            </div>
          ))}

          <button
            type="button"
            onClick={() => photoInput.current?.click()}
            disabled={disabled}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink-300 text-ink-400 hover:bg-ink-50 disabled:opacity-50"
          >
            <ImagePlus className="h-5 w-5" />
            <span className="text-xs">Add photos</span>
          </button>
        </div>
        <p className="text-xs text-ink-400">
          JPEG, PNG, WEBP or GIF, up to {MAX_IMAGE_MB} MB each. The first photo is
          the main one shown on the product card.
        </p>
        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={addPhotos}
          className="hidden"
        />
      </div>

      <div className="space-y-2">
        <Label>Videos (optional)</Label>
        <div className="flex flex-wrap gap-3">
          {videos.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="relative h-24 w-32 overflow-hidden rounded-xl border border-ink-200 bg-black"
            >
              <video
                src={`${videoUrls[index]}#t=0.1`}
                preload="metadata"
                muted
                playsInline
                className="h-full w-full object-cover opacity-90"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white">
                  <Play className="h-4 w-4 fill-current" />
                </span>
              </span>
              {removeButton(() => removeVideo(index), `Remove ${file.name}`)}
            </div>
          ))}

          <button
            type="button"
            onClick={() => videoInput.current?.click()}
            disabled={disabled || videos.length >= MAX_VIDEOS}
            className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink-300 px-2 text-center text-ink-400 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Video className="h-5 w-5" />
            <span className="text-xs">
              {videos.length >= MAX_VIDEOS ? "Limit reached" : "Add videos"}
            </span>
          </button>
        </div>
        <p className="text-xs text-ink-400">
          MP4, WEBM or MOV, up to {MAX_VIDEO_MB} MB each, up to {MAX_VIDEOS} per
          product. Short clips load fastest. They upload after you click Create
          Product, so keep this page open until it finishes.
        </p>
        <input
          ref={videoInput}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          multiple
          onChange={addVideos}
          className="hidden"
        />
      </div>
    </div>
  );
}
