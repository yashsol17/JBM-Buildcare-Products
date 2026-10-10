"use client";

import {
  Boxes,
  CheckSquare,
  ClipboardList,
  FileText,
  ShoppingBag,
  Tags,
  Users,
  UserCog,
  UserPlus,
} from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import LogoutButton from "@/features/auth/components/LogoutButton";
import BrandLogo from "@/components/ui/brand-logo";
import SummaryCards from "@/features/reports/components/SummaryCards";
import TopProductsReport from "@/features/reports/components/TopProductsReport";
import FrequentBuyersReport from "@/features/reports/components/FrequentBuyersReport";
import AttentionCards from "@/features/dashboard/components/AttentionCards";
import WorkspaceNav, { type WorkspaceLink } from "@/features/dashboard/components/WorkspaceNav";
import BatchQrGeneratorTile from "@/features/batches/components/BatchQrGeneratorTile";
import QuotationsTile from "@/features/quotations/components/QuotationsTile";
import { useLanguage } from "@/features/i18n/context/LanguageContext";
import type { TranslationKey } from "@/features/i18n/translations";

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
    href: "/admin/stock",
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

      {/* What actually needs doing, before the navigation to go do it. Was
          on the Stock page; moved here since it's used often enough to want
          front and center, and the attention grid has a gap next to New
          Leads that nothing else was filling. */}
      <div className="mt-8">
        <AttentionCards
          base="/admin"
          trailingSlot={
            <>
              <BatchQrGeneratorTile />
              <QuotationsTile />
            </>
          }
        />
      </div>

      <section aria-labelledby="workspace-heading" className="mt-10">
        <h2
          id="workspace-heading"
          className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink-400"
        >
          {t("staff.yourWorkspace")}
        </h2>

        <WorkspaceNav links={LINKS} />
      </section>

      <section aria-labelledby="reports-heading" className="mt-10">
        <h2
          id="reports-heading"
          className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-ink-400"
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
