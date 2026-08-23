"use client";

import Link from "next/link";
import {
  Boxes,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FileText,
  ShoppingBag,
  Tags,
  Users,
  UserCog,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/AuthContext";
import LogoutButton from "@/features/auth/components/LogoutButton";
import BrandLogo from "@/components/ui/brand-logo";
import SummaryCards from "@/features/reports/components/SummaryCards";
import TopProductsReport from "@/features/reports/components/TopProductsReport";
import FrequentBuyersReport from "@/features/reports/components/FrequentBuyersReport";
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

// Admins hold every permission, so unlike the manager dashboard this list is
// fixed rather than assembled per-account.
const LINKS: WorkspaceLink[] = [
  {
    href: "/admin/products",
    label: "tile.products",
            description: "tile.productsHint",
    icon: Boxes,
  },
  {
    href: "/admin/categories",
    label: "tile.categories",
            description: "tile.categoriesHint",
    icon: Tags,
  },
  {
    href: "/admin/inventory",
    label: "tile.inventory",
            description: "tile.inventoryHint",
    icon: ClipboardList,
  },
  {
    href: "/admin/orders",
    label: "tile.orders",
            description: "tile.ordersHint",
    icon: ShoppingBag,
  },
  {
    href: "/admin/quotes",
    label: "tile.quotes",
            description: "tile.quotesHint",
    icon: FileText,
  },
  {
    href: "/admin/staff",
    label: "tile.staff",
            description: "tile.staffHint",
    icon: Users,
  },
  {
    href: "/admin/crm",
    label: "tile.customers",
            description: "tile.customersHint",
    icon: UserCog,
  },
  {
    href: "/admin/crm/leads",
    label: "tile.leads",
            description: "tile.leadsHint",
    icon: UserPlus,
  },
  {
    href: "/admin/crm/tasks",
    label: "tile.tasks",
            description: "tile.tasksHint",
    icon: CheckSquare,
  },
];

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

export default function AdminDashboardPage() {
  const { t, language } = useLanguage();
  const dateLocale = LOCALE_BY_LANGUAGE[language] ?? "en-IN";
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandLogo size="lg" markOnly priority />
          <div>
            <h1 className="text-[clamp(1.5rem,2vw+1rem,2rem)] font-bold text-brand">
              {t(greetingKey())}, {user?.firstName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-500">
              <span className="rounded-full bg-brand-solid/[0.08] px-2 py-0.5 text-xs font-semibold text-brand">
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

      {/* What actually needs doing, before the navigation to go do it. */}
      <div className="mt-8">
        <AttentionCards base="/admin" />
      </div>

      <section aria-labelledby="workspace-heading" className="mt-10">
        <h2
          id="workspace-heading"
          className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-500"
        >
          {t("staff.yourWorkspace")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
            >
              <Card className="flex h-full items-start gap-4 rounded-2xl border border-ink-200 p-5 transition-shadow group-hover:shadow-md">
                <span className="inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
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

      <section aria-labelledby="reports-heading" className="mt-10">
        <h2
          id="reports-heading"
          className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-500"
        >
          {t("staff.businessOverview")}
        </h2>
        <SummaryCards />

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <TopProductsReport />
          <FrequentBuyersReport />
        </div>
      </section>
    </main>
  );
}
