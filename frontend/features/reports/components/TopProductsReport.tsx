"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { getTopProducts } from "../api/reports.api";
import { TopProduct } from "../types/report.types";
import { formatPrice } from "@/features/products/utils/format";
import { SpinnerBlock } from "@/components/ui/spinner";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const now = new Date();

export default function TopProductsReport() {
  const t = useT();
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [products, setProducts] = useState<TopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Intentional: reset loading/error whenever the selected period changes,
    // right before kicking off the fetch for that period.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    getTopProducts({ period, year, month: period === "month" ? month : undefined })
      .then((res) => setProducts(res.data.products))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load report")
      )
      .finally(() => setLoading(false));
  }, [period, year, month]);

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
          <Trophy className="h-5 w-5 text-brand" /> {t("report.bestSelling")}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-ink-200 p-0.5">
            <button
              onClick={() => setPeriod("month")}
              className={`rounded-md px-3 py-1 text-sm font-medium ${
                period === "month"
                  ? "bg-brand-solid text-white"
                  : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              {t("report.month")}
            </button>
            <button
              onClick={() => setPeriod("year")}
              className={`rounded-md px-3 py-1 text-sm font-medium ${
                period === "year"
                  ? "bg-brand-solid text-white"
                  : "text-ink-600 hover:bg-ink-50"
              }`}
            >
              {t("report.year")}
            </button>
          </div>

          {period === "month" && (
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
            >
              {MONTH_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          )}

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
          >
            {Array.from({ length: 5 }, (_, i) => now.getFullYear() - i).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : products.length === 0 ? (
          <p className="text-sm text-ink-400">No sales in this period.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-ink-100">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
                <tr>
                  <th className="px-4 py-2">#</th>
                  <th className="px-4 py-2">Product</th>
                  <th className="px-4 py-2 text-right">Units Sold</th>
                  <th className="px-4 py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.productName} className="border-t border-ink-100">
                    <td className="px-4 py-2 text-ink-400">{i + 1}</td>
                    <td className="px-4 py-2 font-medium text-ink-800">
                      {p.productName}
                    </td>
                    <td className="px-4 py-2 text-right text-ink-600">
                      {p.totalQuantity}
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-ink-800">
                      {formatPrice(p.totalRevenue)}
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
