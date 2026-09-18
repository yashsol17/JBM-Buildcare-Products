"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { getFrequentBuyers } from "../api/reports.api";
import { FrequentBuyer } from "../types/report.types";
import { formatPrice } from "@/features/products/utils/format";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function FrequentBuyersReport() {
  const t = useT();
  const [buyers, setBuyers] = useState<FrequentBuyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getFrequentBuyers(10)
      .then((res) => setBuyers(res.data.buyers))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load report")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <Users className="h-5 w-5 text-brand" /> {t("report.frequentBuyers")}
      </h2>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : buyers.length === 0 ? (
          <p className="text-sm text-ink-400">{t("report.noRepeatCustomers")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-ink-100">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
                <tr>
                  <th className="px-4 py-2">#</th>
                  <th className="px-4 py-2">Customer</th>
                  <th className="px-4 py-2 text-right">Orders</th>
                  <th className="px-4 py-2 text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {buyers.map((b, i) => (
                  <tr key={b.userId} className="border-t border-ink-100">
                    <td className="px-4 py-2 text-ink-400">{i + 1}</td>
                    <td className="px-4 py-2">
                      <p className="font-medium text-ink-800">
                        {b.firstName} {b.lastName}
                      </p>
                      <p className="text-xs text-ink-500">{b.email}</p>
                    </td>
                    <td className="px-4 py-2 text-right text-ink-600">
                      {b.orderCount}
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-ink-800">
                      {formatPrice(b.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
