"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import {
  listStockHistory,
  StockChangeReason,
  StockMovement,
} from "../api/products.api";

const REASON_LABELS: Record<StockChangeReason, string> = {
  MANUAL_EDIT: "Manual edit",
  CSV_IMPORT: "CSV import",
  VARIANT_CREATED: "Size added",
  ORDER_PLACED: "Order placed",
  ORDER_CANCELLED: "Order cancelled",
};

const REASON_STYLES: Record<StockChangeReason, string> = {
  MANUAL_EDIT: "bg-blue-100 text-blue-700",
  CSV_IMPORT: "bg-purple-100 text-purple-700",
  VARIANT_CREATED: "bg-slate-100 text-slate-600",
  ORDER_PLACED: "bg-orange-100 text-orange-700",
  ORDER_CANCELLED: "bg-green-100 text-green-700",
};

export default function StockHistory() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listStockHistory({ limit: 50 })
      .then((res) => setMovements(res.data.movements))
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Failed to load stock history"
        )
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-700">
        <History className="h-5 w-5 text-[#214B8F]" /> Stock History
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Every stock change, most recent first.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : movements.length === 0 ? (
          <p className="text-sm text-slate-400">No stock changes recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2">When</th>
                  <th className="px-4 py-2">Product</th>
                  <th className="px-4 py-2">Change</th>
                  <th className="px-4 py-2">Reason</th>
                  <th className="px-4 py-2">By</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2">
                      <p className="font-medium text-slate-800">{m.productName}</p>
                      <p className="text-xs text-slate-500">
                        {m.variantLabel} · {m.sku}
                      </p>
                      {(m.batchNumber ||
                        m.manufacturingDate ||
                        m.expiryDate ||
                        m.managerName) && (
                        <p className="mt-0.5 text-xs text-slate-400">
                          {[
                            m.batchNumber && `Batch: ${m.batchNumber}`,
                            m.manufacturingDate &&
                              `Mfg: ${new Date(m.manufacturingDate).toLocaleDateString()}`,
                            m.expiryDate &&
                              `Exp: ${new Date(m.expiryDate).toLocaleDateString()}`,
                            m.managerName && `Manager: ${m.managerName}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`font-medium ${m.change > 0 ? "text-green-700" : "text-red-700"}`}
                      >
                        {m.change > 0 ? "+" : ""}
                        {m.change}
                      </span>
                      <span className="ml-1 text-xs text-slate-400">
                        ({m.previousStock} → {m.newStock})
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${REASON_STYLES[m.reason]}`}
                      >
                        {REASON_LABELS[m.reason]}
                      </span>
                      {m.note && (
                        <span className="ml-1 text-xs text-slate-400">{m.note}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                      {m.userName}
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
