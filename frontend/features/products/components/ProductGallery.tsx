"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Package, Play } from "lucide-react";

import { normalizeProductImage } from "@/lib/cloudinaryTransform";
import { ProductImage, ProductVideo } from "../types/product.types";

type MediaItem =
  | { kind: "image"; id: string; url: string }
  | { kind: "video"; id: string; url: string; posterUrl: string };

interface ProductGalleryProps {
  name: string;
  images: ProductImage[];
  videos?: ProductVideo[];
}

/**
 * The product page's picture area: photos first, then videos, all in one row
 * of thumbnails. Picking a photo shows it large; picking a video plays it in
 * that same large area (a video thumbnail carries a play badge so it's clear
 * which is which).
 */
export default function ProductGallery({
  name,
  images,
  videos = [],
}: ProductGalleryProps) {
  const media: MediaItem[] = [
    ...images.map((img) => ({ kind: "image" as const, id: img.id, url: img.url })),
    ...videos.map((v) => ({
      kind: "video" as const,
      id: v.id,
      url: v.url,
      posterUrl: v.posterUrl,
    })),
  ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = media[selectedIndex] ?? media[0];
  const canNavigate = media.length > 1;

  // Wraps around, so the last picture's "next" is the first and vice versa.
  const step = (delta: number) =>
    setSelectedIndex((i) => (i + delta + media.length) % media.length);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!canNavigate) return;
    // A focused video uses the arrow keys to seek; leave those alone.
    if ((e.target as HTMLElement).tagName === "VIDEO") return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={name}
      onKeyDown={handleKeyDown}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink-50">
        {!active ? (
          <div className="flex h-full w-full items-center justify-center text-ink-300">
            <Package className="h-16 w-16" />
          </div>
        ) : active.kind === "video" ? (
          // Keyed so switching to another video (or back to a photo) unmounts
          // this one and stops it playing in the background.
          <video
            key={active.id}
            src={active.url}
            poster={active.posterUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black object-contain"
          >
            Your browser can&apos;t play this video.
          </video>
        ) : (
          <Image
            src={normalizeProductImage(active.url)}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        )}

        {canNavigate && (
          <>
            {/* Sit at the sides, mid-height, so they never cover a video's own
                controls along the bottom edge. */}
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/70 text-ink-800 shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/70 text-ink-800 shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span
              aria-live="polite"
              className="absolute right-2 top-2 z-10 rounded-full bg-black/45 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm"
            >
              {selectedIndex + 1} / {media.length}
            </span>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {media.map((item, index) => (
            <button
              key={`${item.kind}-${item.id}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={
                item.kind === "video"
                  ? `Play video ${videos.findIndex((v) => v.id === item.id) + 1}`
                  : `Show photo ${index + 1}`
              }
              aria-current={index === selectedIndex}
              className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 ${
                index === selectedIndex ? "border-brand" : "border-transparent"
              }`}
            >
              <Image
                src={item.kind === "video" ? item.posterUrl : item.url}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
              {item.kind === "video" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white">
                    <Play className="h-3 w-3 fill-current" />
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
