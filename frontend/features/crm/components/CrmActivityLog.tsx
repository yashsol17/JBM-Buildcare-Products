"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { getCrmActivityLog } from "../api/crm.api";
import { CrmActivityAction, CrmActivityEntry } from "../types/crm.types";

const ACTION_LABELS: Record<CrmActivityAction, string> = {
  CART_REMINDER_SENT: "Cart reminder sent",
  REVIEW_REQUEST_SENT: "Review request sent",
};

const ACTION_STYLES: Record<CrmActivityAction, string> = {
  CART_REMINDER_SENT: "bg-orange-100 text-orange-700",
  REVIEW_REQUEST_SENT: "bg-green-100 text-green-700",
};

export default function CrmActivityLog() {
  const [activity, setActivity] = useState<CrmActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCrmActivityLog(50)
      .then((res) => setActivity(res.data.activity))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load activity")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-700">
        <History className="h-5 w-5 text-[#214B8F]" /> CRM Activity Log
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Every customer-facing action a Sales Manager takes, most recent first.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : activity.length === 0 ? (
          <p className="text-sm text-slate-400">No CRM activity recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2">When</th>
                  <th className="px-4 py-2">Action</th>
                  <th className="px-4 py-2">Customer</th>
                  <th className="px-4 py-2">By</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${ACTION_STYLES[entry.action]}`}
                      >
                        {ACTION_LABELS[entry.action]}
                      </span>
                      {entry.note && (
                        <span className="ml-1 text-xs text-slate-400">{entry.note}</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <p className="text-slate-700">{entry.customerName}</p>
                      <p className="text-xs text-slate-400">{entry.customerEmail}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                      {entry.userName}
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
