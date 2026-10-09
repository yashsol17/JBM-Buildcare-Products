"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check } from "lucide-react";

import Tooltip from "@/components/ui/tooltip";
import { useT } from "@/features/i18n/context/LanguageContext";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notifications.api";
import { AppNotification } from "../types/notification.types";
import { CLOSE_FLYOUTS_EVENT } from "@/lib/uiEvents";

const POLL_INTERVAL_MS = 45_000;

const formatRelativeTime = (iso: string): string => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
};

export default function NotificationBell() {
  const t = useT();
  const router = useRouter();
  const { user } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = () => {
    listNotifications({ limit: 10 })
      .then((res) => {
        setNotifications(res.data.items);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {
        // Quiet failure — this is a supplementary UI, not core content.
      });
  };

  // Keyed on the signed-in user's id, not just mount: this component lives in
  // the persistent header, so logging out and into a different account is a
  // client-side transition, not a remount. Without this, whoever's now
  // signed in would keep seeing the previous account's notifications —
  // someone else's order details — until the next 45s poll happened to land.
  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    refresh();
    const interval = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  // Closes this dropdown when another header flyout (cart, mobile menu) is
  // about to open, so only one is ever visible.
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener(CLOSE_FLYOUTS_EVENT, close);
    return () => window.removeEventListener(CLOSE_FLYOUTS_EVENT, close);
  }, []);

  const handleItemClick = async (notification: AppNotification) => {
    setOpen(false);

    if (!notification.read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      markNotificationRead(notification.id).catch(() => {
        // Non-critical — worst case it shows unread again next refresh.
      });
    }

    if (notification.link) router.push(notification.link);
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await markAllNotificationsRead();
    } catch {
      refresh();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <Tooltip content={t("staff.notifications")}>
        <button
          type="button"
          onClick={() => {
            const next = !open;
            if (next) window.dispatchEvent(new Event(CLOSE_FLYOUTS_EVENT));
            setOpen(next);
          }}
          aria-label={t("staff.notifications")}
          className="relative rounded-xl p-2.5 text-ink-600 hover:bg-ink-100 hover:text-brand"
        >
          <Bell className="h-6 w-6" />
          {/* Accent rather than red — an unread count is something waiting for
              you, not an error, and red here read as an alert. */}
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[11px] font-semibold text-brand-accent-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </Tooltip>

      {open && (
        <div className="fixed inset-x-4 top-16 z-30 overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <p className="text-sm font-semibold text-ink-700">{t("staff.notifications")}</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 text-xs font-medium text-brand hover:underline"
              >
                <Check className="h-3 w-3" /> {t("staff.markAllRead")}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-ink-400">
              {t("staff.allCaughtUp")}
            </p>
          ) : (
            <ul className="max-h-96 divide-y divide-ink-100 overflow-y-auto">
              {notifications.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`flex w-full gap-2.5 px-4 py-3 text-left hover:bg-ink-50 ${
                      n.read ? "" : "bg-brand-solid/[0.03]"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.read ? "bg-transparent" : "bg-brand-accent"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink-800">
                        {n.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-ink-500">
                        {n.message}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-400">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
