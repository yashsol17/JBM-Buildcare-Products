"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, MessageCircle, Pencil, Send, ShoppingCart, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import {
  convertQuotationToOrder,
  deleteQuotation,
  getQuotationPdfUrl,
  sendQuotation,
  setQuotationStatus,
} from "../api/quotations.api";
import { Quotation, QuotationStatus } from "../types/quotation.types";

const subscribeToNothing = () => () => {};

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

interface QuotationDetailProps {
  quotation: Quotation;
  onChanged: (quotation: Quotation) => void;
  onDeleted: () => void;
  onEdit: () => void;
  onBack: () => void;
}

export default function QuotationDetail({
  quotation,
  onChanged,
  onDeleted,
  onEdit,
  onBack,
}: QuotationDetailProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const run = async (label: string, action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : `Could not ${label}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSend = () =>
    run("send", async () => {
      const res = await sendQuotation(quotation.id);
      onChanged(res.data.quotation);
      setNotice(res.message);
    });

  const handleStatus = (status: QuotationStatus, reason?: string) =>
    run("update status", async () => {
      const res = await setQuotationStatus(quotation.id, status, reason);
      onChanged(res.data.quotation);
      setShowRejectBox(false);
    });

  const handleDelete = () => {
    if (!confirm(`Delete draft quotation ${quotation.quotationNumber}? This cannot be undone.`)) return;
    run("delete", async () => {
      await deleteQuotation(quotation.id);
      onDeleted();
    });
  };

  const handleConvert = () =>
    run("convert to an order", async () => {
      const res = await convertQuotationToOrder(quotation.id);
      setNotice(res.message);
      // The quotation itself doesn't change status on conversion, but
      // convertedOrder now needs to show — simplest is to re-run onChanged
      // with the id present so the UI can link to the new order.
      onChanged({
        ...quotation,
        convertedOrderId: res.data.order.id,
        convertedOrder: res.data.order,
      });
    });

  // window.location isn't available during Next.js's server render of this
  // client component. The server renders null (getServerSnapshot), and the
  // browser swaps in the real origin after hydration without a mismatch.
  const siteOrigin = useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => null
  );

  const canConvert =
    quotation.status === "ACCEPTED" &&
    !quotation.convertedOrderId &&
    !!quotation.customerId &&
    !!quotation.shippingLine1 &&
    !!quotation.shippingCity &&
    !!quotation.shippingState &&
    !!quotation.shippingPostalCode;

  const whatsappHref =
    quotation.contactPhone && siteOrigin
      ? `https://wa.me/91${quotation.contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
          `Hi ${quotation.customerName}, here is your quotation ${quotation.quotationNumber} from JBM Buildcare Products (total ${formatPrice(
            quotation.total
          )}): ${siteOrigin}/quote/${quotation.viewToken}`
        )}`
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button onClick={onBack} className="text-sm text-ink-500 hover:text-brand">
            ← Back to quotations
          </button>
          <h2 className="mt-1 flex items-center gap-2 text-xl font-bold text-ink-800">
            {quotation.quotationNumber}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[quotation.status]}`}>
              {STATUS_LABELS[quotation.status]}
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {quotation.status === "DRAFT" && (
            <>
              <Button variant="outline" onClick={onEdit} className="h-11 rounded-xl px-4">
                <Pencil className="mr-1.5 h-4 w-4" /> Edit
              </Button>
              <Button
                onClick={handleSend}
                disabled={busy}
                className="h-11 rounded-xl bg-brand-solid px-4 hover:bg-brand-solid-hover"
              >
                <Send className="mr-1.5 h-4 w-4" /> Send
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                disabled={busy}
                className="h-11 rounded-xl px-4 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="mr-1.5 h-4 w-4" /> Delete
              </Button>
            </>
          )}

          {quotation.status !== "DRAFT" && (
            <>
              <a href={getQuotationPdfUrl(quotation.id)} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="h-11 rounded-xl px-4">
                  <Download className="mr-1.5 h-4 w-4" /> PDF
                </Button>
              </a>
              {whatsappHref && (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="h-11 rounded-xl px-4">
                    <MessageCircle className="mr-1.5 h-4 w-4" /> WhatsApp
                  </Button>
                </a>
              )}
            </>
          )}

          {(quotation.status === "SENT" || quotation.status === "VIEWED") && (
            <>
              <Button
                onClick={() => handleStatus("ACCEPTED")}
                disabled={busy}
                className="h-11 rounded-xl bg-green-600 px-4 text-white hover:bg-green-700"
              >
                Mark Accepted
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowRejectBox((v) => !v)}
                disabled={busy}
                className="h-11 rounded-xl px-4 text-destructive hover:bg-destructive/10"
              >
                Mark Rejected
              </Button>
            </>
          )}

          {quotation.status === "ACCEPTED" && !quotation.convertedOrderId && (
            <Button
              onClick={handleConvert}
              disabled={busy || !canConvert}
              className="h-11 rounded-xl bg-brand-solid px-4 hover:bg-brand-solid-hover"
              title={!canConvert ? "Needs a linked customer account and a full delivery address" : undefined}
            >
              <ShoppingCart className="mr-1.5 h-4 w-4" /> Convert to Order
            </Button>
          )}
        </div>
      </div>

      {showRejectBox && (
        <Card className="rounded-xl border border-ink-200 p-4">
          <label className="text-sm font-medium text-ink-700">Reason for rejecting (optional)</label>
          <div className="mt-2 flex gap-2">
            <input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="h-11 flex-1 rounded-lg border border-ink-200 px-3 text-sm"
              placeholder="e.g. Price too high"
            />
            <Button
              onClick={() => handleStatus("REJECTED", rejectReason || undefined)}
              disabled={busy}
              className="h-11 rounded-lg bg-destructive px-4 text-white hover:bg-destructive/90"
            >
              Confirm
            </Button>
          </div>
        </Card>
      )}

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>
      )}
      {notice && (
        <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">{notice}</p>
      )}

      {quotation.convertedOrder && (
        <p className="rounded-lg bg-brand-solid/[0.06] px-4 py-2 text-sm text-brand">
          Converted into order <span className="font-semibold">{quotation.convertedOrder.orderNumber}</span>.
        </p>
      )}

      {!canConvert && quotation.status === "ACCEPTED" && !quotation.convertedOrderId && (
        <p className="text-xs text-ink-500">
          To convert this into an order, it needs a linked customer account and a complete delivery
          address (edit isn&apos;t possible now that it&apos;s been sent — link a customer and fill the
          address before sending next time, or contact the customer to confirm and add the details
          manually to the resulting order).
        </p>
      )}

      {/* -------- Customer / meta -------- */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border border-ink-200 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Quotation For</p>
          <p className="mt-1 text-base font-semibold text-ink-800">{quotation.customerName}</p>
          {quotation.companyName && <p className="text-sm text-ink-600">{quotation.companyName}</p>}
          <p className="mt-2 text-sm text-ink-500">
            {[quotation.contactPhone, quotation.contactEmail].filter(Boolean).join(" · ") || "No contact details"}
          </p>
          {quotation.gstin && <p className="text-sm text-ink-500">GSTIN: {quotation.gstin}</p>}
          {(quotation.shippingLine1 || quotation.shippingCity) && (
            <p className="mt-2 text-sm text-ink-500">
              {[quotation.shippingLine1, quotation.shippingLine2, quotation.shippingCity, quotation.shippingState, quotation.shippingPostalCode]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Details</p>
          <dl className="mt-2 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Created by</dt>
              <dd className="text-ink-700">
                {quotation.createdBy.firstName} {quotation.createdBy.lastName}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">Created</dt>
              <dd className="text-ink-700">{new Date(quotation.createdAt).toLocaleDateString()}</dd>
            </div>
            {quotation.sentAt && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Sent</dt>
                <dd className="text-ink-700">{new Date(quotation.sentAt).toLocaleString()}</dd>
              </div>
            )}
            {quotation.viewedAt && (
              <div className="flex justify-between">
                <dt className="text-ink-500">First viewed</dt>
                <dd className="text-ink-700">{new Date(quotation.viewedAt).toLocaleString()}</dd>
              </div>
            )}
            {quotation.validUntil && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Valid until</dt>
                <dd className="text-ink-700">{new Date(quotation.validUntil).toLocaleDateString()}</dd>
              </div>
            )}
            {quotation.creditPeriod && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Credit period</dt>
                <dd className="text-ink-700">{quotation.creditPeriod}</dd>
              </div>
            )}
            {quotation.respondedAt && (
              <div className="flex justify-between">
                <dt className="text-ink-500">Responded</dt>
                <dd className="text-ink-700">{new Date(quotation.respondedAt).toLocaleString()}</dd>
              </div>
            )}
            {quotation.rejectionReason && (
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-ink-500">Rejection reason</dt>
                <dd className="text-right text-ink-700">{quotation.rejectionReason}</dd>
              </div>
            )}
          </dl>
        </Card>
      </div>

      {/* -------- Items -------- */}
      <Card className="rounded-2xl border border-ink-200 p-5">
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-ink-400">Items</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Rate</th>
                <th className="px-3 py-2 text-right">Disc %</th>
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
                  </td>
                  <td className="px-3 py-2 text-right text-ink-600">{item.quantity}</td>
                  <td className="px-3 py-2 text-right text-ink-600">{formatPrice(item.rate)}</td>
                  <td className="px-3 py-2 text-right text-ink-600">
                    {item.discountPercent ? `${item.discountPercent}%` : "-"}
                  </td>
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
            <span>Total</span>
            <span>{formatPrice(quotation.total)}</span>
          </div>
        </div>

        {quotation.notes && (
          <div className="mt-4 border-t border-ink-100 pt-3">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Notes</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink-600">{quotation.notes}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
