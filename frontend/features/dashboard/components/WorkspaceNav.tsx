"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useT } from "@/features/i18n/context/LanguageContext";
import type { TranslationKey } from "@/features/i18n/translations";

export interface WorkspaceLink {
  href: string;
  /** Translation key, resolved here rather than by the caller. */
  label: TranslationKey;
  /** Translation key. Says what the section is for, so the row isn't just a bare noun. */
  description: TranslationKey;
  icon: LucideIcon;
}

interface WorkspaceNavProps {
  links: WorkspaceLink[];
}

// Bigger than the glow's visible footprint on purpose — the extra margin is
// what the heavier blur needs to fully dissolve the circle's own edge
// instead of leaving a visible rim.
const GLOW_SIZE = 420;

/**
 * One card holding a compact list of rows — icon, label, hint, chevron —
 * rather than a grid of separate tiles. A long row reads faster than a tile
 * grid once there are more than a handful of destinations (nine on the
 * admin dashboard), the same way a sidebar list outperforms a tile grid once
 * it holds more than three or four items.
 *
 * A soft, multi-hue glow — the Dolphin mark's own palette (navy, cyan,
 * magenta, green), not a flat brand-blue blob — trails the cursor within the
 * card (not the whole page — each move is measured against this card's own
 * bounding box). The glow's position is written straight to the DOM via a
 * ref rather than through React state, so tracking the mouse never triggers
 * a re-render; the "follows with a bit of lag" feel comes entirely from the
 * CSS transition on `transform`, not from throttling the input.
 */
export default function WorkspaceNav({ links }: WorkspaceNavProps) {
  const t = useT();
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - GLOW_SIZE / 2;
    const y = e.clientY - rect.top - GLOW_SIZE / 2;
    if (glowRef.current) {
      glowRef.current.style.transform = `translate(${x}px, ${y}px)`;
    }
  };

  // A lower peak opacity than a simple 0/1 toggle — the whole point of a
  // "spot" complaint is that it read as a hard smudge; this keeps the glow
  // a faint tint even at its most visible.
  const setGlowVisible = (visible: boolean) => {
    if (glowRef.current) glowRef.current.style.opacity = visible ? "0.35" : "0";
  };

  return (
    <Card
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setGlowVisible(true)}
      onMouseLeave={() => setGlowVisible(false)}
      className="relative divide-y divide-ink-100 overflow-hidden rounded-3xl border border-ink-200/70 p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 rounded-full opacity-0 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: GLOW_SIZE,
          height: GLOW_SIZE,
          filter: "blur(110px)",
          background:
            "conic-gradient(from 0deg, #214b8f, #2bb3c0, #c70f79, #7cb342, #214b8f)",
        }}
      />

      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="workspace-row group relative flex items-center gap-3.5 rounded-2xl px-3.5 py-3.5 outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
        >
          <span className="inline-flex shrink-0 rounded-xl bg-brand-subtle p-2.5 text-brand transition-colors group-hover:bg-brand-subtle-strong">
            <link.icon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink-800">{t(link.label)}</span>
            <span className="block truncate text-sm text-ink-500">{t(link.description)}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
        </Link>
      ))}
    </Card>
  );
}
