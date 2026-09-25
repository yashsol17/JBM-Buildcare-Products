"use client";

import { useEffect, useState } from "react";
import { FileText, Plus } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { SpinnerBlock } from "@/components/ui/spinner";
import { formatPrice } from "@/features/products/utils/format";
import { listQuotations } from "../api/quotations.api";
import { Quotation, QuotationStatus } from "../types/quotation.types";
import QuotationForm from "./QuotationForm";
import QuotationDetail from "./QuotationDetail";

const STATUS_LABELS: Record<QuotationStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  VIEWED: "Viewed",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

const STATUS_STYLES: Record<QuotationStatus, string> = {
  DRAFT: "bg-ink-100 text-ink-600",
  SENT: "bg-blue-100 text-blue-700",
  VIEWED: "bg-purple-100 text-purple-700",
  ACCEPTED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  EXPIRED: "bg-ink-100 text-ink-400",
};

const STATUS_FILTERS: (QuotationStatus | "ALL")[] = [
  "ALL",
  "DRAFT",
  "SENT",
  "VIEWED",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
];

type View = "list" | "create" | "edit" | "detail";

export default function QuotationsWorkspace() {
  const [view, setView] = useState<View>("list");
  const [active, setActive] = useState<Quotation | null>(null);

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<QuotationStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setLoading(true);
    listQuotations({
      search: search || undefined,
      status: status === "ALL" ? undefined : status,
      limit: 50,
    })
      .then((res) => {
        setQuotations(res.data.items);
        setTotal(res.data.total);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load quotations")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (view !== "list") return;
    const timeout = setTimeout(refresh, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, view]);

  if (view === "create") {
    return (
      <Card className="rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-4 text-xl font-bold text-brand">New Quotation</h2>
        <QuotationForm
          mode="create"
          onSaved={(q) => {
            setActive(q);
            setView("detail");
          }}
          onCancel={() => setView("list")}
        />
      </Card>
    );
  }

  if (view === "edit" && active) {
    return (
      <Card className="rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-4 text-xl font-bold text-brand">Edit Quotation</h2>
        <QuotationForm
          mode="edit"
          quotation={active}
          onSaved={(q) => {
            setActive(q);
            setView("detail");
          }}
          onCancel={() => setView("detail")}
        />
      </Card>
    );
  }

  if (view === "detail" && active) {
    return (
      <QuotationDetail
        quotation={active}
        onChanged={setActive}
        onDeleted={() => {
          setActive(null);
          setView("list");
          refresh();
        }}
        onEdit={() => setView("edit")}
        onBack={() => {
          setView("list");
          refresh();
        }}
      />
    );
  }

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
            <FileText className="h-5 w-5 text-brand" /> Quotations
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {total} quotation{total === 1 ? "" : "s"} · draft, send, and convert an accepted
            quotation into an order.
          </p>
        </div>
        <Button
          onClick={() => setView("create")}
          className="h-11 rounded-xl bg-brand-solid px-4 hover:bg-brand-solid-hover"
        >
          <Plus className="mr-1.5 h-4 w-4" /> New Quotation
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by quotation #, name, company or email..."
          className="flex-1"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as QuotationStatus | "ALL")}
          className="h-11 rounded-lg border border-ink-200 px-3 text-sm text-ink-700"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === "ALL" ? "All statuses" : STATUS_LABELS[s]}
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
        ) : quotations.length === 0 ? (
          <p className="text-sm text-ink-400">No quotations match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
                <tr>
                  <th className="px-4 py-2">Quotation #</th>
                  <th className="px-4 py-2">Customer</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Total</th>
                  <th className="px-4 py-2">Valid Until</th>
                  <th className="px-4 py-2">Created</th>
                </tr>
              </thead>
              <tbody>
                {quotations.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => {
                      setActive(q);
                      setView("detail");
                    }}
                    className="cursor-pointer border-t border-ink-100 hover:bg-ink-50"
                  >
                    <td className="px-4 py-2 font-medium text-ink-800">{q.quotationNumber}</td>
                    <td className="px-4 py-2">
                      <p className="text-ink-800">{q.customerName}</p>
                      {q.companyName && <p className="text-xs text-ink-500">{q.companyName}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[q.status]}`}
                      >
                        {STATUS_LABELS[q.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 font-medium text-ink-800">
                      {formatPrice(q.total)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-ink-500">
                      {q.validUntil ? new Date(q.validUntil).toLocaleDateString() : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-ink-500">
                      {new Date(q.createdAt).toLocaleDateString()}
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
