"use client";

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

/**
 * One card holding a compact list of rows — icon, label, hint, chevron —
 * rather than a grid of separate tiles. A long row reads faster than a tile
 * grid once there are more than a handful of destinations (nine on the
 * admin dashboard), the same way a sidebar list outperforms a tile grid once
 * it holds more than three or four items.
 */
export default function WorkspaceNav({ links }: WorkspaceNavProps) {
  const t = useT();

  return (
    <Card className="divide-y divide-ink-100 overflow-hidden rounded-3xl border border-ink-200/70 p-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="group flex items-center gap-3.5 rounded-2xl px-3.5 py-3.5 outline-none transition-colors hover:bg-brand-subtle focus-visible:bg-brand-subtle focus-visible:ring-3 focus-visible:ring-brand/40"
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
