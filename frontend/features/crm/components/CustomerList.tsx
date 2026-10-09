"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Pin, Search, Star, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { getCustomerProfile, listCustomers, setVipOverride } from "../api/crm.api";
import { CustomerProfile, CustomerSegment, CustomerSummary } from "../types/crm.types";
import { SpinnerBlock } from "@/components/ui/spinner";
import CustomerProductDiscounts from "./CustomerProductDiscounts";

/**
 * VIP is the one segment staff can override — a big customer worth treating
 * as VIP before their spend crosses the threshold, or the reverse. Every
 * other segment stays fully automatic.
 */
function VipStatusControl({
  profile,
  onChange,
  saving,
}: {
  profile: CustomerProfile;
  onChange: (value: boolean | null) => void;
  saving: boolean;
}) {
  const { vipOverride, totalOrders, segment } = profile;

  return (
    <div
      className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-ink-200 bg-surface px-3 py-2.5"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-ink-400">VIP status</p>
      <p className="text-sm text-ink-600">
        {vipOverride === true
          ? "Set to VIP by staff, regardless of spend."
          : vipOverride === false
            ? "Kept out of VIP by staff, regardless of spend."
            : totalOrders === 0
              ? "Automatic — can't be VIP with no orders yet."
              : `Automatic — based on lifetime spend (currently ${segment === "VIP" ? "VIP" : "not VIP"}).`}
      </p>
      <div className="ml-auto flex flex-wrap gap-2">
        {vipOverride !== true && (
          <button
            type="button"
            disabled={saving || totalOrders === 0}
            onClick={() => onChange(true)}
            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark as VIP
          </button>
        )}
        {vipOverride !== false && (
          <button
            type="button"
            disabled={saving}
            onClick={() => onChange(false)}
            className="rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Exclude from VIP
          </button>
        )}
        {vipOverride !== null && (
          <button
            type="button"
            disabled={saving}
            onClick={() => onChange(null)}
            className="rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset to automatic
          </button>
        )}
      </div>
    </div>
  );
}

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
  REGULAR: "bg-ink-100 text-ink-600",
  NO_ORDERS: "bg-ink-50 text-ink-400",
};

const SEGMENT_FILTERS: (CustomerSegment | "ALL")[] = [
  "ALL",
  "VIP",
  "AT_RISK",
  "NEW",
  "REGULAR",
  "NO_ORDERS",
];

interface CustomerListProps {
  /** "/admin" or "/manager" — links out to the full Customer 360° profile page. */
  base?: string;
}

export default function CustomerList({ base = "/admin" }: CustomerListProps) {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState<CustomerSegment | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Record<string, CustomerProfile>>({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [vipSavingId, setVipSavingId] = useState<string | null>(null);
  const [vipError, setVipError] = useState<string | null>(null);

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

  const handleSetVip = async (id: string, value: boolean | null) => {
    setVipSavingId(id);
    setVipError(null);
    try {
      const res = await setVipOverride(id, value);
      const profile = res.data.profile;
      setProfiles((prev) => ({ ...prev, [id]: profile }));
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, segment: profile.segment, vipOverride: profile.vipOverride } : c
        )
      );
    } catch (err) {
      setVipError(err instanceof ApiError ? err.message : "Could not update VIP status");
    } finally {
      setVipSavingId(null);
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <Users className="h-5 w-5 text-brand" /> Customers
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        {total} customer{total === 1 ? "" : "s"} · unified profile, lifetime value and
        segment computed from real order history.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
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
          className="rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-700"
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
          <SpinnerBlock />
        ) : customers.length === 0 ? (
          <p className="text-sm text-ink-400">No customers match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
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
                      className="cursor-pointer border-t border-ink-100 hover:bg-ink-50"
                    >
                      <td className="px-4 py-2">
                        <p className="font-medium text-ink-800">
                          {c.firstName} {c.lastName}
                        </p>
                        <p className="text-xs text-ink-500">
                          {c.email}
                          {c.phone && <span className="text-ink-400"> · {c.phone}</span>}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${SEGMENT_STYLES[c.segment]}`}
                          >
                            {SEGMENT_LABELS[c.segment]}
                          </span>
                          {c.vipOverride !== null && (
                            <span
                              title={
                                c.vipOverride
                                  ? "VIP set manually by staff"
                                  : "Kept out of VIP manually by staff"
                              }
                            >
                              <Pin className="h-3 w-3 text-ink-400" />
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-ink-600">
                        {c.totalOrders}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 font-medium text-ink-800">
                        {formatPrice(c.totalSpend)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-ink-600">
                        {formatPrice(c.avgOrderValue)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-ink-500">
                        {c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-2 text-ink-400">
                        {expandedId === c.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </td>
                    </tr>
                    {expandedId === c.id && (
                      <tr className="border-t border-ink-100 bg-ink-50/60">
                        <td colSpan={7} className="px-4 py-3">
                          {profileLoading && !profiles[c.id] ? (
                            <p className="text-sm text-ink-400">Loading order history...</p>
                          ) : profiles[c.id] ? (
                            <>
                              <div className="mb-3 flex justify-end">
                                <Link
                                  href={`${base}/crm/customers/${c.id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex min-h-11 items-center rounded-lg border border-brand px-4 py-2 text-sm font-medium text-brand hover:bg-brand-solid/10"
                                >
                                  Open full Customer 360° profile →
                                </Link>
                              </div>
                              <VipStatusControl
                                profile={profiles[c.id]}
                                saving={vipSavingId === c.id}
                                onChange={(value) => handleSetVip(c.id, value)}
                              />
                              {vipError && (
                                <p className="mb-3 text-sm text-destructive">{vipError}</p>
                              )}
                              <CustomerProductDiscounts
                                customerId={c.id}
                                vipOverride={profiles[c.id].vipOverride}
                                discounts={profiles[c.id].discounts}
                                onChange={(discounts) =>
                                  setProfiles((prev) => ({
                                    ...prev,
                                    [c.id]: { ...prev[c.id], discounts },
                                  }))
                                }
                              />
                              <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                                  Order History
                                </p>
                                {profiles[c.id].orders.length === 0 ? (
                                  <p className="mt-1 text-sm text-ink-400">No orders yet.</p>
                                ) : (
                                  <ul className="mt-2 max-h-[220px] space-y-1 overflow-y-auto pr-1 sm:max-h-[340px]">
                                    {profiles[c.id].orders.map((o) => (
                                      <li
                                        key={o.id}
                                        className="flex items-center justify-between text-sm text-ink-600"
                                      >
                                        <span>
                                          {o.orderNumber} ·{" "}
                                          <span className="text-ink-400">{o.status}</span>
                                        </span>
                                        <span className="flex items-center gap-3">
                                          <span>{formatPrice(o.total)}</span>
                                          <span className="text-xs text-ink-400">
                                            {new Date(o.createdAt).toLocaleDateString()}
                                          </span>
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                                  Reviews
                                </p>
                                {profiles[c.id].reviews.length === 0 ? (
                                  <p className="mt-1 text-sm text-ink-400">
                                    No reviews submitted yet.
                                  </p>
                                ) : (
                                  <ul className="mt-2 max-h-[220px] space-y-2 overflow-y-auto pr-1 sm:max-h-[340px]">
                                    {profiles[c.id].reviews.map((r) => (
                                      <li key={r.id} className="text-sm text-ink-600">
                                        <div className="flex items-center justify-between">
                                          <span className="flex items-center gap-0.5">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                              <Star
                                                key={i}
                                                className={`h-3.5 w-3.5 ${
                                                  i < r.rating
                                                    ? "fill-amber-400 text-amber-400"
                                                    : "text-ink-200"
                                                }`}
                                              />
                                            ))}
                                          </span>
                                          <span className="text-xs text-ink-400">
                                            {r.order.orderNumber}
                                          </span>
                                        </div>
                                        {r.comment && (
                                          <p className="mt-0.5 text-ink-500">{r.comment}</p>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                              </div>
                            </>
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
