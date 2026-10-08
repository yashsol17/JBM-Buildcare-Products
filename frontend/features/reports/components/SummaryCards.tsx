"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Clock, IndianRupee, ShoppingBag } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { getSummary } from "../api/reports.api";
import { ReportsSummary } from "../types/report.types";
import { formatPrice } from "@/features/products/utils/format";

export default function SummaryCards() {
  const t = useT();
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSummary()
      .then((res) => setSummary(res.data))
      // Store the untranslated marker; it is resolved at render so the fetch
      // doesn't need to re-run when the language changes.
      .catch((err) => setError(err instanceof ApiError ? err.message : ""));
  }, []);

  if (error !== null) {
    return (
      <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
        {error || t("report.loadFailed")}
      </p>
    );
  }

  const cards = [
    {
      label: t("report.totalRevenue"),
      value: summary ? formatPrice(summary.totalRevenue) : "—",
      icon: IndianRupee,
      style: "bg-green-50 text-green-700",
    },
    {
      label: t("report.totalOrders"),
      value: summary ? String(summary.totalOrders) : "—",
      icon: ShoppingBag,
      style: "bg-blue-50 text-blue-700",
    },
    {
      label: t("report.paymentPending"),
      value: summary ? String(summary.pendingPaymentCount) : "—",
      icon: Clock,
      style: "bg-orange-50 text-orange-700",
    },
    {
      label: t("report.lowStockItems"),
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
          className="rounded-2xl border border-ink-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-[0_6px_16px_-10px_rgba(15,23,42,0.2)]"
        >
          <div className={`inline-flex rounded-xl p-2 ${card.style}`}>
            <card.icon className="h-5 w-5" />
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink-800">{card.value}</p>
          <p className="text-sm text-ink-500">{card.label}</p>
        </Card>
      ))}
    </div>
  );
}
