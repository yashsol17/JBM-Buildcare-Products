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
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "../utils/statusBadge";
import { getItemAvailability } from "../utils/itemAvailability";
import { formatPrice } from "@/features/products/utils/format";
import { payForOrder } from "@/features/payments/utils/payForOrder";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { SpinnerBlock } from "@/components/ui/spinner";
import DeliveryLocationMap from "@/features/maps/components/DeliveryLocationMap";

const SELF_CANCELLABLE = ["PENDING_PAYMENT", "CONFIRMED"];

export default function OrderDetailView() {
  const t = useT();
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
          text: t("orders.buyAgainNone"),
          tone: "warning",
        });
      } else if (skipped.length > 0) {
        const summary = t("orders.buyAgainAdded", { count: added.length });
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
        onSettled: async (outcome) => {
          if (outcome === "failed") setError(t("payment.failedBanner"));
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
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SpinnerBlock />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link href="/login" className="font-semibold text-brand">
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
        <h1 className="text-2xl font-bold text-brand">{t("thankYou.notFound")}</h1>
        <p className="mt-2 text-ink-500">{error}</p>
      </main>
    );
  }

  if (!order) return null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <BackButton href="/orders" label={t("orders.backToOrders")} className="mb-4" />

      {justPlaced && (
        <Card className="mb-6 flex-row items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
          <div>
            <p className="font-medium text-green-800">{t("orders.placedOk")}</p>
            <p className="text-sm text-green-700">
              {order.status === "CONFIRMED"
                ? t("orders.paymentReceived")
                : t("orders.paymentFollowUp")}
            </p>
          </div>
          <button
            onClick={() => setJustPlaced(false)}
            className="ml-auto text-sm text-green-700 hover:underline"
          >
            {t("orders.dismiss")}
          </button>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand">{order.orderNumber}</h1>
          <p className="text-sm text-ink-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${ORDER_STATUS_STYLES[order.status]}`}
        >
          {t(`status.${order.status}`)}
        </span>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card className="mt-6 rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-4 font-semibold text-ink-700">{t("orders.items")}</h2>
        <div className="space-y-3">
          {order.items.map((item) => {
            const availability = getItemAvailability(item);
            return (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium text-ink-800">{item.productName}</p>
                  <p className="text-ink-500">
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
                <p className="font-medium text-ink-800">
                  {formatPrice(item.lineTotal)}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex justify-between border-t border-ink-100 pt-4 font-bold text-ink-800">
          <span>{t("common.total")}</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </Card>

      <Card className="mt-6 rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-2 font-semibold text-ink-700">{t("checkout.payment")}</h2>
        <p className="text-sm text-ink-600">
          {t("orders.paymentMethod")}:{" "}
          {order.paymentMethod === "ONLINE"
            ? t("orders.methodOnline")
            : t("orders.methodOffline")}
        </p>
        {order.payments.length > 0 && (
          <div className="mt-2 space-y-1">
            {order.payments.map((payment) => (
              <div key={payment.id} className="flex items-center gap-2 text-sm text-ink-600">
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
                {payment.refundedAt && (
                  <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-500">
                    Refunded {new Date(payment.refundedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mt-6 rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-2 font-semibold text-ink-700">{t("orders.shippingTo")}</h2>
        <p className="text-sm text-ink-600">{order.shippingName}</p>
        <p className="text-sm text-ink-600">
          {order.shippingLine1}
          {order.shippingLine2 ? `, ${order.shippingLine2}` : ""}, {order.shippingCity},{" "}
          {order.shippingState} {order.shippingPostalCode}
        </p>
        <p className="text-sm text-ink-600">{order.shippingPhone}</p>
        {order.shippingLatitude != null && order.shippingLongitude != null && (
          <div className="mt-3">
            <DeliveryLocationMap
              latitude={order.shippingLatitude}
              longitude={order.shippingLongitude}
            />
          </div>
        )}
        {order.notes && (
          <p className="mt-2 text-sm text-ink-500">
            {t("orders.note")}: {order.notes}
          </p>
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
          {buyingAgain ? t("orders.buyingAgain") : t("orders.buyAgain")}
        </Button>

        {order.status === "PENDING_PAYMENT" && (
          <Button
            disabled={paying}
            onClick={handlePayNow}
            className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            <CreditCard className="mr-1 h-4 w-4" />
            {paying ? t("orders.opening") : t("orders.payNow")}
          </Button>
        )}

        {(isStaff || order.status === "DELIVERED") && (
          <a href={getInvoiceUrl(order.id)}>
            <Button variant="outline" className="rounded-xl">
              <Download className="mr-1 h-4 w-4" /> {t("orders.downloadInvoice")}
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
            {cancelling ? t("orders.cancelling") : t("orders.cancelOrder")}
          </Button>
        )}
      </div>

      {!isStaff && order.status !== "DELIVERED" && (
        <p className="mt-3 text-xs text-ink-400">
          The invoice will be available to download once this order is delivered.
        </p>
      )}

      <ConfirmDialog
        open={confirmCancelOpen}
        title={t("orders.cancelConfirmTitle")}
        description={t("orders.cancelConfirmBody")}
        confirmLabel={t("orders.cancelOrder")}
        cancelLabel={t("orders.keepOrder")}
        destructive
        busy={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </main>
  );
}
