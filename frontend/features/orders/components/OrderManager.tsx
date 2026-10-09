"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Pencil, QrCode, Search, Undo2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { refundPayment } from "@/features/payments/api/payments.api";
import {
  getInvoiceUrl,
  listOrders,
  updateOrderItemBatches,
  updateOrderShipping,
  updateOrderStatus,
} from "../api/orders.api";
import { Order, OrderStatus } from "../types/order.types";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "../utils/statusBadge";
import { formatPrice } from "@/features/products/utils/format";
import { SpinnerBlock } from "@/components/ui/spinner";
import DeliveryLocationMap from "@/features/maps/components/DeliveryLocationMap";

const ALL_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const FINALIZED: OrderStatus[] = ["DELIVERED", "CANCELLED"];

export default function OrderManager() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  // Both seeded from the URL so links in from elsewhere — global search, and
  // the dashboard's attention cards — land here already filtered.
  const [statusFilter, setStatusFilter] = useState<string>(
    () => searchParams.get("status") ?? ""
  );
  const [search, setSearch] = useState(() => searchParams.get("search") ?? "");
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [editingShipping, setEditingShipping] = useState(false);
  const [shippingForm, setShippingForm] = useState({
    shippingName: "",
    shippingPhone: "",
    shippingLine1: "",
    shippingLine2: "",
    shippingCity: "",
    shippingState: "",
    shippingPostalCode: "",
    notes: "",
  });
  const [savingShipping, setSavingShipping] = useState(false);
  const [batchNumbers, setBatchNumbers] = useState<Record<string, string>>({});
  const [savingBatches, setSavingBatches] = useState(false);
  const [batchSaved, setBatchSaved] = useState(false);

  const refresh = () => {
    setLoading(true);
    listOrders({ status: statusFilter || undefined, search: search || undefined, limit: 100 })
      .then((res) => setOrders(res.items))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load orders")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timeout = setTimeout(refresh, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  useEffect(() => {
    if (!activeOrder) return;

    // Re-syncs only when switching to a different order, not on every
    // in-place update (e.g. a status change) — that would wipe out
    // whatever the manager is mid-way through typing.
    const timeout = setTimeout(() => {
      setBatchNumbers(
        Object.fromEntries(
          activeOrder.items.map((item) => [item.id, item.batchNumber ?? ""])
        )
      );
      setBatchSaved(false);
    }, 0);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrder?.id]);

  const handleRefund = async (paymentId: string) => {
    if (!activeOrder || !confirm("Mark this payment as refunded? Process the actual refund in the Razorpay dashboard first.")) {
      return;
    }

    setRefundingId(paymentId);
    setError(null);

    try {
      const res = await refundPayment(paymentId);
      setActiveOrder({
        ...activeOrder,
        payments: activeOrder.payments.map((p) =>
          p.id === paymentId ? { ...p, refundedAt: res.data.payment.refundedAt } : p
        ),
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not mark payment refunded");
    } finally {
      setRefundingId(null);
    }
  };

  const startEditShipping = () => {
    if (!activeOrder) return;
    setShippingForm({
      shippingName: activeOrder.shippingName,
      shippingPhone: activeOrder.shippingPhone,
      shippingLine1: activeOrder.shippingLine1,
      shippingLine2: activeOrder.shippingLine2 ?? "",
      shippingCity: activeOrder.shippingCity,
      shippingState: activeOrder.shippingState,
      shippingPostalCode: activeOrder.shippingPostalCode,
      notes: activeOrder.notes ?? "",
    });
    setEditingShipping(true);
  };

  const handleShippingSave = async () => {
    if (!activeOrder) return;

    setSavingShipping(true);
    setError(null);

    try {
      const res = await updateOrderShipping(activeOrder.id, {
        ...shippingForm,
        shippingLine2: shippingForm.shippingLine2 || null,
        notes: shippingForm.notes || null,
      });
      setActiveOrder(res.data.order);
      setEditingShipping(false);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save changes");
    } finally {
      setSavingShipping(false);
    }
  };

  const handleSaveBatches = async () => {
    if (!activeOrder) return;

    setSavingBatches(true);
    setBatchSaved(false);
    setError(null);

    try {
      const res = await updateOrderItemBatches(
        activeOrder.id,
        activeOrder.items.map((item) => ({
          itemId: item.id,
          batchNumber: batchNumbers[item.id]?.trim() || null,
        }))
      );
      setActiveOrder(res.data.order);
      setBatchSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save batch numbers");
    } finally {
      setSavingBatches(false);
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!activeOrder) return;

    setUpdating(true);
    setError(null);

    try {
      const res = await updateOrderStatus(activeOrder.id, newStatus);
      setActiveOrder(res.data.order);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update status");
    } finally {
      setUpdating(false);
    }
  };

  if (activeOrder) {
    return (
      <div>
        <button
          onClick={() => {
            setActiveOrder(null);
            setEditingShipping(false);
          }}
          className="mb-4 rounded-xl px-3 py-2 text-base font-medium text-brand hover:bg-brand-subtle active:bg-brand-subtle-strong"
        >
          ← Back to orders
        </button>

        {error && (
          <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-brand">
            {activeOrder.orderNumber}
          </h1>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${ORDER_STATUS_STYLES[activeOrder.status]}`}
            >
              {ORDER_STATUS_LABELS[activeOrder.status]}
            </span>
            <a href={getInvoiceUrl(activeOrder.id)}>
              <Button variant="outline" size="sm" className="rounded-xl">
                <Download className="mr-1.5 h-3.5 w-3.5" /> Invoice
              </Button>
            </a>
          </div>
        </div>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-2 font-semibold text-ink-700">Customer</h2>
          <p className="text-sm text-ink-600">
            {activeOrder.user.firstName} {activeOrder.user.lastName} ·{" "}
            {activeOrder.user.email}
          </p>
        </Card>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 font-semibold text-ink-700">Items</h2>
          <div className="space-y-4">
            {activeOrder.items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-end justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-ink-800">{item.productName}</p>
                  <p className="text-ink-500">
                    {item.variantLabel} · {item.sku} · x{item.quantity}
                  </p>
                </div>
                <div className="flex items-end gap-4">
                  <div className="space-y-1">
                    <Label htmlFor={`batch-${item.id}`} className="text-xs text-ink-400">
                      Batch No.
                    </Label>
                    <Input
                      id={`batch-${item.id}`}
                      value={batchNumbers[item.id] ?? ""}
                      onChange={(e) => {
                        setBatchSaved(false);
                        setBatchNumbers((prev) => ({ ...prev, [item.id]: e.target.value }));
                      }}
                      placeholder="e.g. 250726"
                      className="h-8 w-32 rounded-lg text-sm"
                    />
                  </div>
                  <p className="font-medium text-ink-800">
                    {formatPrice(item.lineTotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-4">
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="outline"
                disabled={savingBatches}
                onClick={handleSaveBatches}
                className="rounded-lg"
              >
                <QrCode className="mr-1 h-3.5 w-3.5" />
                {savingBatches ? "Saving..." : "Save Batch Numbers"}
              </Button>
              {batchSaved && (
                <span className="text-xs text-green-600">
                  Saved — the invoice QR code will reflect this.
                </span>
              )}
            </div>
            <div className="text-right font-bold text-ink-800">
              <span className="mr-2 font-normal text-ink-600">Total</span>
              {formatPrice(activeOrder.total)}
            </div>
          </div>
        </Card>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-2 font-semibold text-ink-700">Payment</h2>
          <p className="text-sm text-ink-600">
            Method:{" "}
            {activeOrder.paymentMethod === "ONLINE"
              ? "Online"
              : "Pay Later (Bank Transfer/COD)"}
          </p>
          {activeOrder.payments.length > 0 && (
            <div className="mt-2 space-y-1">
              {activeOrder.payments.map((payment) => (
                <div key={payment.id} className="flex flex-wrap items-center gap-2 text-sm text-ink-600">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[payment.status]}`}
                  >
                    {PAYMENT_STATUS_LABELS[payment.status]}
                  </span>
                  <span>
                    {formatPrice(payment.amount)} &middot;{" "}
                    {new Date(payment.createdAt).toLocaleString()}
                  </span>
                  {payment.failureReason && (
                    <span className="text-ink-400">({payment.failureReason})</span>
                  )}
                  {payment.status === "SUCCESS" &&
                    (payment.refundedAt ? (
                      <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-500">
                        Refunded {new Date(payment.refundedAt).toLocaleDateString()}
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={refundingId === payment.id}
                        onClick={() => handleRefund(payment.id)}
                        className="h-7 rounded-lg px-2 text-xs"
                      >
                        <Undo2 className="mr-1 h-3 w-3" />
                        {refundingId === payment.id ? "Marking..." : "Mark as Refunded"}
                      </Button>
                    ))}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold text-ink-700">Shipping To</h2>
            {!editingShipping && !FINALIZED.includes(activeOrder.status) && (
              <button
                onClick={startEditShipping}
                className="flex items-center gap-1 text-sm font-medium text-brand hover:underline"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            )}
          </div>

          {editingShipping ? (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="shippingName">Full Name</Label>
                  <Input
                    id="shippingName"
                    value={shippingForm.shippingName}
                    onChange={(e) =>
                      setShippingForm((f) => ({ ...f, shippingName: e.target.value }))
                    }
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="shippingPhone">Phone</Label>
                  <Input
                    id="shippingPhone"
                    value={shippingForm.shippingPhone}
                    onChange={(e) =>
                      setShippingForm((f) => ({ ...f, shippingPhone: e.target.value }))
                    }
                    className="h-9 rounded-lg"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="shippingLine1">Address Line 1</Label>
                <Input
                  id="shippingLine1"
                  value={shippingForm.shippingLine1}
                  onChange={(e) =>
                    setShippingForm((f) => ({ ...f, shippingLine1: e.target.value }))
                  }
                  className="h-9 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="shippingLine2">Address Line 2 (optional)</Label>
                <Input
                  id="shippingLine2"
                  value={shippingForm.shippingLine2}
                  onChange={(e) =>
                    setShippingForm((f) => ({ ...f, shippingLine2: e.target.value }))
                  }
                  className="h-9 rounded-lg"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="shippingCity">City</Label>
                  <Input
                    id="shippingCity"
                    value={shippingForm.shippingCity}
                    onChange={(e) =>
                      setShippingForm((f) => ({ ...f, shippingCity: e.target.value }))
                    }
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="shippingState">State</Label>
                  <Input
                    id="shippingState"
                    value={shippingForm.shippingState}
                    onChange={(e) =>
                      setShippingForm((f) => ({ ...f, shippingState: e.target.value }))
                    }
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="shippingPostalCode">Postal Code</Label>
                  <Input
                    id="shippingPostalCode"
                    value={shippingForm.shippingPostalCode}
                    onChange={(e) =>
                      setShippingForm((f) => ({ ...f, shippingPostalCode: e.target.value }))
                    }
                    className="h-9 rounded-lg"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="notes">Order Notes</Label>
                <Textarea
                  id="notes"
                  value={shippingForm.notes}
                  onChange={(e) =>
                    setShippingForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  rows={3}
                  className="rounded-lg"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={savingShipping}
                  onClick={handleShippingSave}
                  className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover"
                >
                  {savingShipping ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={savingShipping}
                  onClick={() => setEditingShipping(false)}
                  className="rounded-lg"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink-600">{activeOrder.shippingName}</p>
              <p className="text-sm text-ink-600">
                {activeOrder.shippingLine1}
                {activeOrder.shippingLine2 ? `, ${activeOrder.shippingLine2}` : ""},{" "}
                {activeOrder.shippingCity}, {activeOrder.shippingState}{" "}
                {activeOrder.shippingPostalCode}
              </p>
              <p className="text-sm text-ink-600">{activeOrder.shippingPhone}</p>
              {activeOrder.shippingLatitude != null && activeOrder.shippingLongitude != null && (
                <div className="mt-3">
                  <DeliveryLocationMap
                    latitude={activeOrder.shippingLatitude}
                    longitude={activeOrder.shippingLongitude}
                  />
                </div>
              )}
              {activeOrder.notes && (
                <p className="mt-2 text-sm text-ink-500">Note: {activeOrder.notes}</p>
              )}
            </>
          )}
        </Card>

        {!FINALIZED.includes(activeOrder.status) && (
          <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
            <h2 className="mb-3 font-semibold text-ink-700">Update Status</h2>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.filter((s) => s !== activeOrder.status).map((s) => (
                <Button
                  key={s}
                  variant="outline"
                  disabled={updating}
                  onClick={() => handleStatusUpdate(s)}
                  className={`rounded-xl ${s === "CANCELLED" ? "border-destructive text-destructive hover:bg-destructive/10" : ""}`}
                >
                  Mark as {ORDER_STATUS_LABELS[s]}
                </Button>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand">Orders</h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input
              placeholder="Search by order #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-input bg-transparent px-3 text-sm"
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <SpinnerBlock />
      ) : orders.length === 0 ? (
        <p className="text-ink-400">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink-200">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setActiveOrder(order)}
                  className="cursor-pointer border-t border-ink-100 hover:bg-ink-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-ink-800">
                    {order.orderNumber}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {order.user.firstName} {order.user.lastName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {order.paymentMethod === "ONLINE" ? "Online" : "Pay Later"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-ink-800">
                    {formatPrice(order.total)}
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
