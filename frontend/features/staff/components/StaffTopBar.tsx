"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

import NotificationBell from "@/features/notifications/components/NotificationBell";
import GlobalSearch from "@/features/search/components/GlobalSearch";
import ThemeToggle from "@/features/theme/components/ThemeToggle";
import LanguageToggle from "@/features/i18n/components/LanguageToggle";
import { useT } from "@/features/i18n/context/LanguageContext";
import PushTokenRegistrar from "@/features/push/components/PushTokenRegistrar";

interface StaffTopBarProps {
  dashboardHref: "/manager" | "/admin";
}

/**
 * Thin persistent utility bar above every manager/admin page — home for
 * things that should be reachable no matter which section you're in
 * (notifications, global search), separate from each page's own header.
 * Deliberately has no brand logo of its own — every page below already
 * shows one prominently, so a second here would just be duplicated.
 */
export default function StaffTopBar({ dashboardHref }: StaffTopBarProps) {
  const t = useT();

  return (
    <>
      <PushTokenRegistrar />
      <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-surface/95 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <Link
            href={dashboardHref}
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-brand-subtle hover:text-brand"
          >
            <LayoutDashboard className="h-3.5 w-3.5" /> {t("staff.dashboard")}
          </Link>

          <div className="flex items-center gap-1">
            <GlobalSearch />
            <LanguageToggle />
            <ThemeToggle />
            <span className="mx-1 h-5 w-px bg-ink-200" aria-hidden />
            <NotificationBell />
          </div>
        </div>
      </header>
    </>
  );
}
