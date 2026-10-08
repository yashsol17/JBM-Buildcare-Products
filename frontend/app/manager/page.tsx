"use client";

import Link from "next/link";
import {
  Boxes,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FileText,
  Lock,
  ShoppingBag,
  UserPlus,
  UserCog,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/AuthContext";
import { userCan } from "@/features/auth/hooks/useCan";
import LogoutButton from "@/features/auth/components/LogoutButton";
import BrandLogo from "@/components/ui/brand-logo";
import SummaryCards from "@/features/reports/components/SummaryCards";
import AttentionCards from "@/features/dashboard/components/AttentionCards";
import { useLanguage } from "@/features/i18n/context/LanguageContext";
import type { TranslationKey } from "@/features/i18n/translations";

interface WorkspaceLink {
  href: string;
  /** Translation key, resolved in the component where the hook lives. */
  label: TranslationKey;
  /** Translation key. Says what the section is for, so the tile isn't just a bare noun. */
  description: TranslationKey;
  icon: LucideIcon;
}

// Dates follow the reader's language: Marathi and Hindi both render Indian
// month and weekday names, English keeps the en-IN format staff already know.
const LOCALE_BY_LANGUAGE: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

const greetingKey = (): TranslationKey => {
  const hour = new Date().getHours();
  if (hour < 12) return "staff.greetingMorning";
  if (hour < 17) return "staff.greetingAfternoon";
  return "staff.greetingEvening";
};

export default function ManagerDashboardPage() {
  const { t, language } = useLanguage();
  const dateLocale = LOCALE_BY_LANGUAGE[language] ?? "en-IN";
  const { user } = useAuth();

  const canProducts = userCan(user, "MANAGE_PRODUCTS");
  const canInventory = userCan(user, "MANAGE_INVENTORY");
  const canOrders = userCan(user, "MANAGE_ORDERS");
  const canCrm = userCan(user, "MANAGE_CRM");
  const canReports = userCan(user, "VIEW_REPORTS");
  const hasAnyAccess =
    canProducts || canInventory || canOrders || canCrm || canReports;

  const links: WorkspaceLink[] = [
    ...(canProducts
      ? ([
          {
            href: "/manager/products",
            label: "tile.products",
            description: "tile.productsHint",
            icon: Boxes,
          },
        ] satisfies WorkspaceLink[])
      : []),
    ...(canInventory
      ? ([
          {
            href: "/manager/stock",
            label: "tile.inventory",
            description: "tile.inventoryHint",
            icon: ClipboardList,
          },
        ] satisfies WorkspaceLink[])
      : []),
    ...(canOrders
      ? ([
          {
            href: "/manager/orders",
            label: "tile.orders",
            description: "tile.ordersHint",
            icon: ShoppingBag,
          },
          {
            href: "/manager/quotes",
            label: "tile.quotes",
            description: "tile.quotesHint",
            icon: FileText,
          },
        ] satisfies WorkspaceLink[])
      : []),
    ...(canCrm
      ? ([
          {
            href: "/manager/crm",
            label: "tile.customers",
            description: "tile.customersHint",
            icon: UserCog,
          },
          {
            href: "/manager/crm/leads",
            label: "tile.leads",
            description: "tile.leadsHint",
            icon: UserPlus,
          },
          {
            href: "/manager/crm/tasks",
            label: "tile.myTasks",
            description: "tile.myTasksHint",
            icon: CheckSquare,
          },
        ] satisfies WorkspaceLink[])
      : []),
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-200/70 bg-surface px-6 py-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Soft, blurred color wash echoing the Dolphin mark's own palette
            (navy, magenta, green, cyan) — same compositor-only blob technique
            as the storefront hero. Restrained in light mode (a quiet glass
            tint); in dark mode the same blobs run much more saturated, the
            way a bright blur reads as an ambient glow against near-black
            instead of a wash against white. */}
        <div
          className="hero-blob hero-blob-a -left-24 -top-28 h-80 w-80 bg-brand-solid/[0.14] dark:bg-brand-solid/[0.5]"
          aria-hidden="true"
        />
        <div
          className="hero-blob hero-blob-b -top-16 left-1/4 h-72 w-72 bg-[#2bb3c0]/[0.14] dark:bg-[#2bb3c0]/[0.45]"
          aria-hidden="true"
        />
        <div
          className="hero-blob hero-blob-a right-10 -top-24 h-72 w-72 bg-brand-accent/[0.12] dark:bg-brand-accent/[0.4]"
          style={{ animationDelay: "-6s" }}
          aria-hidden="true"
        />
        <div
          className="hero-blob hero-blob-b -right-20 -bottom-20 h-64 w-64 bg-[#7cb342]/[0.12] dark:bg-[#7cb342]/[0.35]"
          style={{ animationDelay: "-11s" }}
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo size="lg" markOnly priority />
            <div>
              <h1 className="text-[clamp(1.5rem,2vw+1rem,2rem)] font-bold tracking-tight text-brand">
                {t(greetingKey())}, {user?.firstName}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink-500">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-surface px-2.5 py-0.5 text-xs font-semibold text-brand">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
                  {t(user?.role === "ADMIN" ? "staff.roleAdmin" : "staff.roleManager")}
                </span>
                <span>
                  {new Date().toLocaleDateString(dateLocale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>
          <LogoutButton />
        </div>
      </div>

      {!hasAnyAccess && (
        <Card className="mt-8 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-medium text-orange-800">No permissions assigned</p>
            <p className="text-sm text-orange-700">
              Your account doesn&apos;t currently have access to any sections. Ask
              an Admin to grant permissions from the Staff page.
            </p>
          </div>
        </Card>
      )}

      {/* What actually needs doing, before the navigation to go do it. */}
      <div className="mt-8">
        <AttentionCards base="/manager" />
      </div>

      {links.length > 0 && (
        <section aria-labelledby="workspace-heading" className="mt-10">
          <h2
            id="workspace-heading"
            className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink-400"
          >
            {t("staff.yourWorkspace")}
          </h2>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
              >
                <Card className="flex h-full items-start gap-4 rounded-2xl border border-ink-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all group-hover:-translate-y-0.5 group-hover:border-brand/25 group-hover:shadow-[0_8px_20px_-8px_rgba(33,75,143,0.25)]">
                  <span className="inline-flex shrink-0 rounded-xl bg-brand-subtle p-2.5 text-brand transition-colors group-hover:bg-brand-subtle-strong">
                    <link.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 font-semibold text-ink-800">
                      {t(link.label)}
                      <ChevronRight className="h-4 w-4 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                    </p>
                    <p className="mt-0.5 text-sm text-ink-500">
                      {t(link.description)}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Reports are opt-in per manager — most managers won't have this. */}
      {canReports && (
        <section aria-labelledby="reports-heading" className="mt-10">
          <h2
            id="reports-heading"
            className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink-400"
          >
            {t("staff.businessOverview")}
          </h2>
          <SummaryCards />
        </section>
      )}
    </main>
  );
}
