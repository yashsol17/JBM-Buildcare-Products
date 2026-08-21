"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

import NotificationBell from "@/features/notifications/components/NotificationBell";
import GlobalSearch from "@/features/search/components/GlobalSearch";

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
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
        <Link
          href={dashboardHref}
          className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#214B8F]"
        >
          <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
        </Link>

        <div className="flex items-center gap-2">
          <GlobalSearch />
          <NotificationBell />
        </div>
      </div>
    </header>
  );
}
