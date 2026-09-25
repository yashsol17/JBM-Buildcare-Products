"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Download, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SpinnerBlock } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import {
  getPublicQuotationPdfUrl,
  getQuotationByToken,
  respondToQuotation,
} from "@/features/quotations/api/quotations.api";
import { Quotation, QuotationStatus } from "@/features/quotations/types/quotation.types";

const STATUS_LABELS: Record<QuotationStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  VIEWED: "Viewed",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export default function PublicQuotationPage() {
  const params = useParams<{ token: string }>();

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [responding, setResponding] = useState(false);
  const [respondError, setRespondError] = useState<string | null>(null);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    getQuotationByToken(params.token)
      .then((res) => setQuotation(res.data.quotation))
      .catch((err) =>
        setError(
          err instanceof ApiError && err.status === 404
            ? "This quotation link isn't valid, or the quotation hasn't been sent yet."
            : "Something went wrong loading this quotation."
        )
      )
      .finally(() => setLoading(false));
  }, [params.token]);

  const respond = async (action: "accept" | "reject") => {
    setResponding(true);
    setRespondError(null);
    try {
      const res = await respondToQuotation(
        params.token,
        action,
        action === "reject" ? rejectReason || undefined : undefined
      );
      setQuotation(res.data.quotation);
      setShowRejectBox(false);
    } catch (err) {
      setRespondError(err instanceof ApiError ? err.message : "Could not record your response");
    } finally {
      setResponding(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <SpinnerBlock />
      </main>
    );
  }

  if (error || !quotation) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-ink-600">{error ?? "Quotation not found."}</p>
      </main>
    );
  }

  const canRespond = quotation.status === "SENT" || quotation.status === "VIEWED";

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Card className="rounded-2xl border border-ink-200 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Quotation</p>
            <h1 className="text-2xl font-bold text-brand">{quotation.quotationNumber}</h1>
            <p className="mt-1 text-sm text-ink-500">
              From JBM Buildcare Products, for {quotation.customerName}
              {quotation.companyName ? ` (${quotation.companyName})` : ""}
            </p>
          </div>
          <a href={getPublicQuotationPdfUrl(params.token)} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="rounded-xl">
              <Download className="mr-1.5 h-4 w-4" /> Download PDF
            </Button>
          </a>
        </div>

        {quotation.validUntil && (
          <p className="mt-3 text-sm text-ink-500">
            Valid until <span className="font-medium text-ink-700">{new Date(quotation.validUntil).toLocaleDateString()}</span>
          </p>
        )}
        {quotation.creditPeriod && (
          <p className="mt-1 text-sm text-ink-500">
            Credit period: <span className="font-medium text-ink-700">{quotation.creditPeriod}</span>
          </p>
        )}

        <div className="mt-6 overflow-x-auto rounded-xl border border-ink-200">
          <table className="w-full min-w-[500px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Rate</th>
                <th className="px-3 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map((item) => (
                <tr key={item.id} className="border-t border-ink-100">
                  <td className="px-3 py-2">
                    <p className="font-medium text-ink-800">{item.productName}</p>
                    {(item.variantLabel || item.sku) && (
                      <p className="text-xs text-ink-400">
                        {[item.variantLabel, item.sku].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {item.discountPercent > 0 && (
                      <p className="text-xs text-green-600">{item.discountPercent}% off</p>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-ink-600">{item.quantity}</td>
                  <td className="px-3 py-2 text-right text-ink-600">{formatPrice(item.rate)}</td>
                  <td className="px-3 py-2 text-right font-medium text-ink-800">
                    {formatPrice(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto mt-4 max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between text-ink-600">
            <span>Items Subtotal</span>
            <span>{formatPrice(quotation.subtotal)}</span>
          </div>
          {Number(quotation.transportCharge) > 0 && (
            <div className="flex justify-between text-ink-600">
              <span>Transport / Delivery</span>
              <span>{formatPrice(quotation.transportCharge)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-ink-200 pt-1.5 text-base font-bold text-ink-900">
            <span>Total (incl. GST)</span>
            <span>{formatPrice(quotation.total)}</span>
          </div>
        </div>

        {quotation.notes && (
          <div className="mt-6 rounded-xl bg-ink-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Notes</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink-600">{quotation.notes}</p>
          </div>
        )}

        {/* -------- Status / response -------- */}
        <div className="mt-8 border-t border-ink-200 pt-6">
          {quotation.status === "ACCEPTED" && (
            <p className="flex items-center gap-2 text-sm font-medium text-green-700">
              <CheckCircle2 className="h-5 w-5" /> You accepted this quotation. We&apos;ll be in touch
              to arrange your order.
            </p>
          )}
          {quotation.status === "REJECTED" && (
            <p className="flex items-center gap-2 text-sm font-medium text-red-700">
              <XCircle className="h-5 w-5" /> You declined this quotation.
            </p>
          )}
          {quotation.status === "EXPIRED" && (
            <p className="text-sm text-ink-500">
              This quotation has expired. Please contact us for an updated quote.
            </p>
          )}

          {canRespond && (
            <div className="space-y-3">
              <p className="text-sm text-ink-600">Would you like to proceed with this quotation?</p>
              {respondError && (
                <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
                  {respondError}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => respond("accept")}
                  disabled={responding}
                  className="rounded-xl bg-green-600 text-white hover:bg-green-700"
                >
                  Accept Quotation
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRejectBox((v) => !v)}
                  disabled={responding}
                  className="rounded-xl text-destructive hover:bg-destructive/10"
                >
                  Decline
                </Button>
              </div>
              {showRejectBox && (
                <div className="flex gap-2">
                  <input
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="h-10 flex-1 rounded-lg border border-ink-200 px-3 text-sm"
                  />
                  <Button
                    onClick={() => respond("reject")}
                    disabled={responding}
                    className="rounded-lg bg-destructive text-white hover:bg-destructive/90"
                  >
                    Confirm Decline
                  </Button>
                </div>
              )}
            </div>
          )}

          <p className="mt-4 text-xs text-ink-400">
            Status: {STATUS_LABELS[quotation.status]} · Questions? Call us on +91 85303 86363.
          </p>
        </div>
      </Card>
    </main>
  );
}
