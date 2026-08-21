"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CreditCard, Download, RotateCcw } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BackButton from "@/components/ui/back-button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import { buyAgain, cancelOrder, getInvoiceUrl, getOrder } from "../api/orders.api";
import { Order } from "../types/order.types";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "../utils/statusBadge";
import { getItemAvailability } from "../utils/itemAvailability";
import { formatPrice } from "@/features/products/utils/format";
import { payForOrder } from "@/features/payments/utils/payForOrder";
import { ApiError } from "@/lib/api";

const SELF_CANCELLABLE = ["PENDING_PAYMENT", "CONFIRMED"];

export default function OrderDetailView() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { refetch: refetchCart } = useCart();
  const isStaff = user?.role === "ADMIN" || user?.role === "MANAGER";

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [buyingAgain, setBuyingAgain] = useState(false);
  const [buyAgainMessage, setBuyAgainMessage] = useState<
    { text: string; tone: "success" | "warning" } | null
  >(null);
  const [paying, setPaying] = useState(false);
  const [justPlaced, setJustPlaced] = useState(
    () => searchParams.get("new") === "1"
  );

  useEffect(() => {
    if (!user) return;

    getOrder(params.id)
      .then((res) => setOrder(res.data.order))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Order not found")
      )
      .finally(() => setLoading(false));
  }, [params.id, user]);

  const handleCancel = async () => {
    if (!order) return;

    setCancelling(true);
    setError(null);

    try {
      const res = await cancelOrder(order.id);
      setOrder(res.data.order);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel order");
    } finally {
      setCancelling(false);
      setConfirmCancelOpen(false);
    }
  };

  const handleBuyAgain = async () => {
    if (!order) return;

    setBuyingAgain(true);
    setBuyAgainMessage(null);
    setError(null);

    try {
      const res = await buyAgain(order.id);
      await refetchCart();

      const { added, skipped } = res.data;

      if (added.length === 0) {
        setBuyAgainMessage({
          text: "None of these items are available anymore.",
          tone: "warning",
        });
      } else if (skipped.length > 0) {
        const summary = `Added ${added.length} item(s) to your cart.`;
        setBuyAgainMessage({
          text: `${summary} ${skipped.length} item(s) couldn't be added: ${skipped
            .map((s) => `${s.productName} (${s.reason})`)
            .join(", ")}`,
          tone: "warning",
        });
      } else {
        router.push("/cart");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add items to cart");
    } finally {
      setBuyingAgain(false);
    }
  };

  const handlePayNow = async () => {
    if (!order) return;

    setPaying(true);
    setError(null);

    try {
      await payForOrder({
        orderId: order.id,
        user,
        onSettled: async () => {
          try {
            const res = await getOrder(order.id);
            setOrder(res.data.order);
          } catch {
            // Ignore refresh failure — the order status will still be
            // correct next time the page loads.
          }
        },
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start payment");
    } finally {
      setPaying(false);
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-400">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-500">
          <Link href="/login" className="font-semibold text-[#214B8F]">
            Sign in
          </Link>{" "}
          to view this order.
        </p>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#214B8F]">Order not found</h1>
        <p className="mt-2 text-slate-500">{error}</p>
      </main>
    );
  }

  if (!order) return null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <BackButton href="/orders" label="Back to Orders" className="mb-4" />

      {justPlaced && (
        <Card className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
          <div>
            <p className="font-medium text-green-800">Order placed successfully</p>
            <p className="text-sm text-green-700">
              {order.status === "CONFIRMED"
                ? "Payment received — your order is confirmed."
                : "We'll be in touch to confirm payment for this order."}
            </p>
          </div>
          <button
            onClick={() => setJustPlaced(false)}
            className="ml-auto text-sm text-green-700 hover:underline"
          >
            Dismiss
          </button>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#214B8F]">{order.orderNumber}</h1>
          <p className="text-sm text-slate-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${ORDER_STATUS_STYLES[order.status]}`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card className="mt-6 rounded-2xl border border-slate-200 p-6">
        <h2 className="mb-4 font-semibold text-slate-700">Items</h2>
        <div className="space-y-3">
          {order.items.map((item) => {
            const availability = getItemAvailability(item);
            return (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-800">{item.productName}</p>
                  <p className="text-slate-500">
                    {item.variantLabel} · {item.sku} · x{item.quantity}
                  </p>
                  {availability && (
                    <span
                      className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${availability.style}`}
                    >
                      <AlertTriangle className="h-3 w-3" /> {availability.label}
                    </span>
                  )}
                </div>
                <p className="font-medium text-slate-800">
                  {formatPrice(item.lineTotal)}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 font-bold text-slate-800">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </Card>

      <Card className="mt-6 rounded-2xl border border-slate-200 p-6">
        <h2 className="mb-2 font-semibold text-slate-700">Payment</h2>
        <p className="text-sm text-slate-600">
          Method: {order.paymentMethod === "ONLINE" ? "Online" : "Pay Later (Bank Transfer/COD)"}
        </p>
        {order.payments.length > 0 && (
          <div className="mt-2 space-y-1">
            {order.payments.map((payment) => (
              <div key={payment.id} className="flex items-center gap-2 text-sm text-slate-600">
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
                  <span className="text-slate-400">({payment.failureReason})</span>
                )}
                {payment.refundedAt && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                    Refunded {new Date(payment.refundedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mt-6 rounded-2xl border border-slate-200 p-6">
        <h2 className="mb-2 font-semibold text-slate-700">Shipping To</h2>
        <p className="text-sm text-slate-600">{order.shippingName}</p>
        <p className="text-sm text-slate-600">
          {order.shippingLine1}
          {order.shippingLine2 ? `, ${order.shippingLine2}` : ""}, {order.shippingCity},{" "}
          {order.shippingState} {order.shippingPostalCode}
        </p>
        <p className="text-sm text-slate-600">{order.shippingPhone}</p>
        {order.notes && (
          <p className="mt-2 text-sm text-slate-500">Note: {order.notes}</p>
        )}
      </Card>

      {buyAgainMessage && (
        <p
          className={`mt-4 flex items-start gap-2 rounded-lg px-4 py-2 text-sm ${
            buyAgainMessage.tone === "warning"
              ? "bg-orange-50 text-orange-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {buyAgainMessage.tone === "warning" && (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {buyAgainMessage.text}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={buyingAgain}
          onClick={handleBuyAgain}
          className="rounded-xl"
        >
          <RotateCcw className="mr-1 h-4 w-4" />
          {buyingAgain ? "Adding to cart..." : "Buy Again"}
        </Button>

        {order.status === "PENDING_PAYMENT" && (
          <Button
            disabled={paying}
            onClick={handlePayNow}
            className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
          >
            <CreditCard className="mr-1 h-4 w-4" />
            {paying ? "Opening..." : "Pay Now"}
          </Button>
        )}

        {(isStaff || order.status === "DELIVERED") && (
          <a href={getInvoiceUrl(order.id)}>
            <Button variant="outline" className="rounded-xl">
              <Download className="mr-1 h-4 w-4" /> Download Invoice
            </Button>
          </a>
        )}

        {SELF_CANCELLABLE.includes(order.status) && (
          <Button
            variant="outline"
            disabled={cancelling}
            onClick={() => setConfirmCancelOpen(true)}
            className="rounded-xl border-destructive text-destructive hover:bg-destructive/10"
          >
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </Button>
        )}
      </div>

      {!isStaff && order.status !== "DELIVERED" && (
        <p className="mt-3 text-xs text-slate-400">
          The invoice will be available to download once this order is delivered.
        </p>
      )}

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Cancel this order?"
        description="This can't be undone. Any items reserved for this order will be released back into stock."
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        destructive
        busy={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </main>
  );
}
