"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { listRawMaterialHistory } from "../api/raw-materials.api";
import { RawMaterialChangeReason, RawMaterialMovement } from "../types/raw-material.types";
import { SpinnerBlock } from "@/components/ui/spinner";

const REASON_LABELS: Record<RawMaterialChangeReason, string> = {
  MANUAL_EDIT: "Manual edit",
  CSV_IMPORT: "CSV import",
  RESTOCKED: "Restocked",
  CONSUMED: "Consumed",
};

const REASON_STYLES: Record<RawMaterialChangeReason, string> = {
  MANUAL_EDIT: "bg-blue-100 text-blue-700",
  CSV_IMPORT: "bg-purple-100 text-purple-700",
  RESTOCKED: "bg-green-100 text-green-700",
  CONSUMED: "bg-orange-100 text-orange-700",
};

export default function RawMaterialHistory() {
  const [movements, setMovements] = useState<RawMaterialMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listRawMaterialHistory({ limit: 50 })
      .then((res) => setMovements(res.data.movements))
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Failed to load raw material history"
        )
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <History className="h-5 w-5 text-brand" /> Raw Stock History
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        Every raw material stock change, most recent first.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : movements.length === 0 ? (
          <p className="text-sm text-ink-400">No stock changes recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
                <tr>
                  <th className="px-4 py-2">When</th>
                  <th className="px-4 py-2">Material</th>
                  <th className="px-4 py-2">Change</th>
                  <th className="px-4 py-2">Reason</th>
                  <th className="px-4 py-2">By</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id} className="border-t border-ink-100">
                    <td className="whitespace-nowrap px-4 py-2 text-ink-500">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2">
                      <p className="font-medium text-ink-800">{m.materialName}</p>
                      {m.sku && <p className="text-xs text-ink-500">{m.sku}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`font-medium ${m.change > 0 ? "text-green-700" : "text-red-700"}`}
                      >
                        {m.change > 0 ? "+" : ""}
                        {m.change}
                      </span>
                      <span className="ml-1 text-xs text-ink-400">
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
                        <span className="ml-1 text-xs text-ink-400">{m.note}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-ink-600">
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
