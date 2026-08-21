"use client";

import { Fragment, useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Search, Star, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { getCustomerProfile, listCustomers } from "../api/crm.api";
import { CustomerProfile, CustomerSegment, CustomerSummary } from "../types/crm.types";

const SEGMENT_LABELS: Record<CustomerSegment, string> = {
  VIP: "VIP",
  AT_RISK: "At Risk",
  NEW: "New",
  REGULAR: "Regular",
  NO_ORDERS: "No Orders",
};

const SEGMENT_STYLES: Record<CustomerSegment, string> = {
  VIP: "bg-blue-100 text-blue-700",
  AT_RISK: "bg-orange-100 text-orange-700",
  NEW: "bg-purple-100 text-purple-700",
  REGULAR: "bg-slate-100 text-slate-600",
  NO_ORDERS: "bg-slate-50 text-slate-400",
};

const SEGMENT_FILTERS: (CustomerSegment | "ALL")[] = [
  "ALL",
  "VIP",
  "AT_RISK",
  "NEW",
  "REGULAR",
  "NO_ORDERS",
];

export default function CustomerList() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<CustomerSegment | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Record<string, CustomerProfile>>({});
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      listCustomers({
        search: search || undefined,
        segment: segment === "ALL" ? undefined : segment,
        limit: 50,
      })
        .then((res) => {
          setCustomers(res.data.items);
          setTotal(res.data.total);
        })
        .catch((err) =>
          setError(err instanceof ApiError ? err.message : "Failed to load customers")
        )
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, segment]);

  const toggleExpand = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    if (!profiles[id]) {
      setProfileLoading(true);
      try {
        const res = await getCustomerProfile(id);
        setProfiles((prev) => ({ ...prev, [id]: res.data.profile }));
      } catch {
        // Row stays expanded with a quiet failure; the summary row already
        // has the customer's core numbers.
      } finally {
        setProfileLoading(false);
      }
    }
  };

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-700">
        <Users className="h-5 w-5 text-[#214B8F]" /> Customers
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        {total} customer{total === 1 ? "" : "s"} · unified profile, lifetime value and
        segment computed from real order history.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
        <select
          value={segment}
          onChange={(e) => setSegment(e.target.value as CustomerSegment | "ALL")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
        >
          {SEGMENT_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === "ALL" ? "All segments" : SEGMENT_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : customers.length === 0 ? (
          <p className="text-sm text-slate-400">No customers match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2">Customer</th>
                  <th className="px-4 py-2">Segment</th>
                  <th className="px-4 py-2">Orders</th>
                  <th className="px-4 py-2">Lifetime Value</th>
                  <th className="px-4 py-2">Avg Order Value</th>
                  <th className="px-4 py-2">Last Order</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <Fragment key={c.id}>
                    <tr
                      onClick={() => toggleExpand(c.id)}
                      className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-2">
                        <p className="font-medium text-slate-800">
                          {c.firstName} {c.lastName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.email}
                          {c.phone && <span className="text-slate-400"> · {c.phone}</span>}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${SEGMENT_STYLES[c.segment]}`}
                        >
                          {SEGMENT_LABELS[c.segment]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                        {c.totalOrders}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-800">
                        {formatPrice(c.totalSpend)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                        {formatPrice(c.avgOrderValue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                        {c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-2 text-slate-400">
                        {expandedId === c.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </td>
                    </tr>
                    {expandedId === c.id && (
                      <tr className="border-t border-slate-100 bg-slate-50/60">
                        <td colSpan={7} className="px-4 py-3">
                          {profileLoading && !profiles[c.id] ? (
                            <p className="text-sm text-slate-400">Loading order history...</p>
                          ) : profiles[c.id] ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  Order History
                                </p>
                                {profiles[c.id].orders.length === 0 ? (
                                  <p className="mt-1 text-sm text-slate-400">No orders yet.</p>
                                ) : (
                                  <ul className="mt-2 space-y-1">
                                    {profiles[c.id].orders.map((o) => (
                                      <li
                                        key={o.id}
                                        className="flex items-center justify-between text-sm text-slate-600"
                                      >
                                        <span>
                                          {o.orderNumber} ·{" "}
                                          <span className="text-slate-400">{o.status}</span>
                                        </span>
                                        <span className="flex items-center gap-3">
                                          <span>{formatPrice(o.total)}</span>
                                          <span className="text-xs text-slate-400">
                                            {new Date(o.createdAt).toLocaleDateString()}
                                          </span>
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  Reviews
                                </p>
                                {profiles[c.id].reviews.length === 0 ? (
                                  <p className="mt-1 text-sm text-slate-400">
                                    No reviews submitted yet.
                                  </p>
                                ) : (
                                  <ul className="mt-2 space-y-2">
                                    {profiles[c.id].reviews.map((r) => (
                                      <li key={r.id} className="text-sm text-slate-600">
                                        <div className="flex items-center justify-between">
                                          <span className="flex items-center gap-0.5">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                              <Star
                                                key={i}
                                                className={`h-3.5 w-3.5 ${
                                                  i < r.rating
                                                    ? "fill-amber-400 text-amber-400"
                                                    : "text-slate-200"
                                                }`}
                                              />
                                            ))}
                                          </span>
                                          <span className="text-xs text-slate-400">
                                            {r.order.orderNumber}
                                          </span>
                                        </div>
                                        {r.comment && (
                                          <p className="mt-0.5 text-slate-500">{r.comment}</p>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-destructive">
                              Could not load order history.
                            </p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
