"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  PackageX,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { useT } from "@/features/i18n/context/LanguageContext";
import type { TranslationKey } from "@/features/i18n/translations";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/context/AuthContext";
import { userCan } from "@/features/auth/hooks/useCan";
import { listOrders } from "@/features/orders/api/orders.api";
import { listInventory } from "@/features/products/api/products.api";
import { listTasks } from "@/features/tasks/api/tasks.api";
import { listLeads } from "@/features/leads/api/leads.api";
import { isLowStock } from "@/features/products/constants";

type Tone = "urgent" | "warn" | "info";

interface Metric {
  key: string;
  label: TranslationKey;
  /** Shown under the number — says what to actually do about it. */
  hint: TranslationKey;
  value: number;
  href: string;
  icon: LucideIcon;
  tone: Tone;
}

const TONE_STYLES: Record<Tone, string> = {
  urgent: "bg-red-50 text-red-600",
  warn: "bg-amber-50 text-amber-600",
  info: "bg-blue-50 text-blue-600",
};

const CLEAR_STYLE = "bg-emerald-50 text-emerald-600";

interface AttentionCardsProps {
  /** "/manager" or "/admin" — metrics link into the matching workspace. */
  base: string;
  /** An extra, non-metric card rendered in the same grid as the metrics —
   *  falls into whatever cell the grid has left over (e.g. next to "New
   *  Leads" when that's the last, unpaired metric). Shown regardless of
   *  whether the metrics themselves are still loading, since it has its own
   *  independent data. */
  trailingSlot?: ReactNode;
}

export default function AttentionCards({ base, trailingSlot }: AttentionCardsProps) {
  const t = useT();
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<Metric[] | null>(null);

  const canInventory = userCan(user, "MANAGE_INVENTORY");
  const canOrders = userCan(user, "MANAGE_ORDERS");
  const canCrm = userCan(user, "MANAGE_CRM");

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    // Only the permitted endpoints are called at all — requesting one the
    // account can't access would 403 and surface an error for something the
    // manager was never meant to see in the first place.
    const load = async () => {
      const [awaitingPayment, toFulfil, inventory, overdueTasks, newLeads] =
        await Promise.all([
          canOrders
            ? listOrders({ status: "PENDING_PAYMENT", limit: 1 })
                .then((r) => r.pagination.total)
                .catch(() => 0)
            : Promise.resolve(0),
          canOrders
            ? listOrders({ status: "CONFIRMED", limit: 1 })
                .then((r) => r.pagination.total)
                .catch(() => 0)
            : Promise.resolve(0),
          canInventory
            ? listInventory()
                .then((r) => r.data.variants)
                .catch(() => [])
            : Promise.resolve([]),
          canCrm
            ? listTasks({ status: "PENDING", overdueOnly: true })
                .then((r) => r.data.tasks.length)
                .catch(() => 0)
            : Promise.resolve(0),
          canCrm
            ? listLeads({ status: "NEW", limit: 1 })
                .then((r) => r.data.total)
                .catch(() => 0)
            : Promise.resolve(0),
        ]);

      if (cancelled) return;

      const outOfStock = inventory.filter((v) => v.stock === 0).length;
      const lowStock = inventory.filter(
        (v) => v.stock > 0 && isLowStock(v.stock, v.lowStockThreshold)
      ).length;

      const next: Metric[] = [];

      if (canOrders) {
        next.push({
          key: "to-fulfil",
          label: "attention.readyToFulfil",
          hint: "attention.readyToFulfilHint",
          value: toFulfil,
          href: `${base}/orders?status=CONFIRMED`,
          icon: ArrowRight,
          tone: "info",
        });
        next.push({
          key: "awaiting-payment",
          label: "attention.awaitingPayment",
          hint: "attention.awaitingPaymentHint",
          value: awaitingPayment,
          href: `${base}/orders?status=PENDING_PAYMENT`,
          icon: Clock,
          tone: "warn",
        });
      }

      if (canInventory) {
        next.push({
          key: "out-of-stock",
          label: "attention.outOfStock",
          hint: "attention.outOfStockHint",
          value: outOfStock,
          href: `${base}/inventory`,
          icon: PackageX,
          tone: "urgent",
        });
        next.push({
          key: "low-stock",
          label: "attention.lowStock",
          hint: "attention.lowStockHint",
          value: lowStock,
          href: `${base}/inventory`,
          icon: AlertTriangle,
          tone: "warn",
        });
      }

      if (canCrm) {
        next.push({
          key: "overdue-tasks",
          label: "attention.overdueTasks",
          hint: "attention.overdueTasksHint",
          value: overdueTasks,
          href: `${base}/crm/tasks`,
          icon: Clock,
          tone: "urgent",
        });
        next.push({
          key: "new-leads",
          label: "attention.newLeads",
          hint: "attention.newLeadsHint",
          value: newLeads,
          href: `${base}/crm/leads`,
          icon: UserPlus,
          tone: "info",
        });
      }

      setMetrics(next);
    };

    load();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, base]);

  if (!canOrders && !canInventory && !canCrm) return null;

  if (!metrics) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card
            key={i}
            className="flex-row items-center rounded-xl border border-ink-200/70 px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] [--card-spacing:0.75rem]"
          >
            <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
            <div className="flex-1">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="mt-1.5 h-3 w-20" />
            </div>
          </Card>
        ))}
        {trailingSlot}
      </div>
    );
  }

  const allClear = metrics.every((m) => m.value === 0);

  return (
    <section aria-labelledby="attention-heading">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2
          id="attention-heading"
          className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-400"
        >
          {t("search.needsAttention")}
        </h2>
        {allClear && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Everything is up to date
          </span>
        )}
      </div>

      {/* One row per metric rather than a stacked block — the count and its
          label read together on a single line, which roughly halves the height
          of the panel without losing any of the information. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => {
          const clear = metric.value === 0;
          // A zero isn't a problem, so it drops the alarm colour and reads as
          // resolved — same layout, so the row never jumps as numbers change.
          const Icon = clear ? CheckCircle2 : metric.icon;
          // "Ready to fulfil" is where paid orders land, waiting to be shipped
          // — the thing staff need to see first — so it gets a visibly bigger
          // card instead of blending in with the rest of the attention grid.
          const emphasized = metric.key === "to-fulfil";

          return (
            <Link
              key={metric.key}
              href={metric.href}
              aria-label={`${t(metric.label)}: ${metric.value}. ${t(metric.hint)}.`}
              className={`group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand/40 ${
                emphasized ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""
              }`}
            >
              {/* flex-row and the spacing override are deliberate: Card's own
                  base is `flex flex-col` with a 1rem gap, which would keep the
                  contents stacked and the card tall. */}
              <Card
                className={`h-full flex-row items-center rounded-xl border shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_16px_-10px_rgba(15,23,42,0.2)] [--card-spacing:0.75rem] ${
                  emphasized
                    ? "border-brand/30 bg-brand-solid/[0.04] px-5 py-5 lg:flex-col lg:items-start lg:justify-center lg:gap-3"
                    : "border-ink-200/70 px-3.5"
                }`}
              >
                <span
                  className={`inline-flex shrink-0 rounded-lg ${emphasized ? "p-3" : "p-2"} ${
                    clear ? CLEAR_STYLE : TONE_STYLES[metric.tone]
                  }`}
                >
                  <Icon className={emphasized ? "h-6 w-6" : "h-4 w-4"} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline gap-1.5">
                    <span
                      className={`font-bold tabular-nums ${emphasized ? "text-3xl" : "text-xl"} ${
                        clear ? "text-ink-400" : "text-ink-800"
                      }`}
                    >
                      {metric.value}
                    </span>
                    <span
                      className={`truncate font-medium text-ink-700 ${emphasized ? "text-base" : "text-sm"}`}
                    >
                      {t(metric.label)}
                    </span>
                  </p>
                  <p className={`truncate text-ink-400 ${emphasized ? "text-sm" : "text-xs"}`}>
                    {t(metric.hint)}
                  </p>
                </div>

                <ArrowRight
                  className={`shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand ${
                    emphasized ? "hidden h-4 w-4 lg:block" : "h-4 w-4"
                  }`}
                />
              </Card>
            </Link>
          );
        })}
        {trailingSlot}
      </div>
    </section>
  );
}
