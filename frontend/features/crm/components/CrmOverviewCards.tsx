"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, MessageSquareHeart, ShoppingCart, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { getCrmOverview } from "../api/crm.api";
import { CrmOverview } from "../types/crm.types";

export default function CrmOverviewCards() {
  const [overview, setOverview] = useState<CrmOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCrmOverview()
      .then((res) => setOverview(res.data))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load overview")
      );
  }, []);

  if (error) {
    return (
      <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  const cards = [
    {
      label: "VIP Customers",
      value: overview ? String(overview.segmentCounts.VIP) : "—",
      sub: overview ? `of ${overview.totalCustomers} total` : undefined,
      icon: Users,
      style: "bg-blue-50 text-blue-700",
    },
    {
      label: "At-Risk Customers",
      value: overview ? String(overview.segmentCounts.AT_RISK) : "—",
      sub: "no order in 60+ days",
      icon: AlertTriangle,
      style: "bg-orange-50 text-orange-700",
    },
    {
      label: "Abandoned Carts",
      value: overview ? String(overview.abandonedCartCount) : "—",
      sub: overview ? formatPrice(overview.abandonedCartValue) + " in value" : undefined,
      icon: ShoppingCart,
      style: "bg-red-50 text-red-700",
    },
    {
      label: "Review Requests Due",
      value: overview ? String(overview.pendingReviewRequestCount) : "—",
      sub: overview ? `${overview.reviewRequestsSentThisWeek} sent this week` : undefined,
      icon: MessageSquareHeart,
      style: "bg-green-50 text-green-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="rounded-2xl border border-slate-200 p-5">
          <div className={`inline-flex rounded-xl p-2 ${card.style}`}>
            <card.icon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">{card.value}</p>
          <p className="text-sm text-slate-500">{card.label}</p>
          {card.sub && <p className="mt-0.5 text-xs text-slate-400">{card.sub}</p>}
        </Card>
      ))}
    </div>
  );
}
