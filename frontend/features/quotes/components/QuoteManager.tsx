"use client";

import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { listQuoteRequests, updateQuoteStatus } from "../api/quotes.api";
import { QuoteRequest, QuoteStatus } from "../types/quote.types";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_STYLES } from "../utils/statusBadge";
import { SpinnerBlock } from "@/components/ui/spinner";

const ALL_STATUSES: QuoteStatus[] = ["PENDING", "CONTACTED", "CLOSED"];

export default function QuoteManager() {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [activeQuote, setActiveQuote] = useState<QuoteRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const refresh = () => {
    setLoading(true);
    listQuoteRequests()
      .then((res) => setQuotes(res.data.quotes))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load quote requests")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Intentional fetch-on-mount; refresh's own setState calls happen
    // after its internal await, not synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  const handleStatusUpdate = async (status: QuoteStatus) => {
    if (!activeQuote) return;

    setUpdating(true);
    setError(null);

    try {
      const res = await updateQuoteStatus(activeQuote.id, status);
      setActiveQuote(res.data.quote);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update status");
    } finally {
      setUpdating(false);
    }
  };

  if (activeQuote) {
    return (
      <div>
        <button
          onClick={() => setActiveQuote(null)}
          className="mb-4 rounded-xl px-3 py-2 text-base font-medium text-brand hover:bg-brand-subtle active:bg-brand-subtle-strong"
        >
          ← Back to quote requests
        </button>

        {error && (
          <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-brand">
            {activeQuote.contactName}
            {activeQuote.companyName && (
              <span className="ml-2 text-base font-normal text-ink-500">
                ({activeQuote.companyName})
              </span>
            )}
          </h1>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${QUOTE_STATUS_STYLES[activeQuote.status]}`}
          >
            {QUOTE_STATUS_LABELS[activeQuote.status]}
          </span>
        </div>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-2 font-semibold text-ink-700">Contact</h2>
          <p className="text-sm text-ink-600">
            {activeQuote.contactPhone} · {activeQuote.contactEmail}
          </p>
          <p className="mt-1 text-xs text-ink-400">
            Account: {activeQuote.user.firstName} {activeQuote.user.lastName} (
            {activeQuote.user.email})
          </p>
        </Card>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 font-semibold text-ink-700">Requested Items</h2>
          <div className="space-y-3">
            {activeQuote.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium text-ink-800">{item.productName}</p>
                  <p className="text-ink-500">
                    {item.variantLabel} · {item.sku}
                  </p>
                </div>
                <p className="font-medium text-ink-800">x{item.quantity}</p>
              </div>
            ))}
          </div>
        </Card>

        {activeQuote.notes && (
          <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
            <h2 className="mb-2 font-semibold text-ink-700">Notes</h2>
            <p className="text-sm text-ink-600">{activeQuote.notes}</p>
          </Card>
        )}

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-3 font-semibold text-ink-700">Update Status</h2>
          <div className="flex flex-wrap gap-2">
            {ALL_STATUSES.filter((s) => s !== activeQuote.status).map((s) => (
              <Button
                key={s}
                variant="outline"
                disabled={updating}
                onClick={() => handleStatusUpdate(s)}
                className="rounded-xl"
              >
                Mark as {QUOTE_STATUS_LABELS[s]}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-brand">Bulk Quote Requests</h1>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <SpinnerBlock />
      ) : quotes.length === 0 ? (
        <p className="text-ink-400">No quote requests yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink-200">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr
                  key={quote.id}
                  onClick={() => setActiveQuote(quote)}
                  className="cursor-pointer border-t border-ink-100 hover:bg-ink-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-ink-800">
                    {quote.contactName}
                    <p className="text-xs font-normal text-ink-400">
                      {quote.contactPhone}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {quote.companyName ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {quote.items.length} item(s)
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {new Date(quote.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${QUOTE_STATUS_STYLES[quote.status]}`}
                    >
                      {QUOTE_STATUS_LABELS[quote.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
