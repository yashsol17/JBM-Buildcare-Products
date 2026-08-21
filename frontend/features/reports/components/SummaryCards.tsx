"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Clock, IndianRupee, ShoppingBag } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { getSummary } from "../api/reports.api";
import { ReportsSummary } from "../types/report.types";
import { formatPrice } from "@/features/products/utils/format";

export default function SummaryCards() {
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSummary()
      .then((res) => setSummary(res.data))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load summary")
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
      label: "Total Revenue",
      value: summary ? formatPrice(summary.totalRevenue) : "—",
      icon: IndianRupee,
      style: "bg-green-50 text-green-700",
    },
    {
      label: "Total Orders",
      value: summary ? String(summary.totalOrders) : "—",
      icon: ShoppingBag,
      style: "bg-blue-50 text-blue-700",
    },
    {
      label: "Payment Pending",
      value: summary ? String(summary.pendingPaymentCount) : "—",
      icon: Clock,
      style: "bg-orange-50 text-orange-700",
    },
    {
      label: "Low Stock Items",
      value: summary ? String(summary.lowStockCount) : "—",
      icon: AlertTriangle,
      style: "bg-red-50 text-red-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="rounded-2xl border border-slate-200 p-5"
        >
          <div className={`inline-flex rounded-xl p-2 ${card.style}`}>
            <card.icon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">{card.value}</p>
          <p className="text-sm text-slate-500">{card.label}</p>
        </Card>
      ))}
    </div>
  );
}
