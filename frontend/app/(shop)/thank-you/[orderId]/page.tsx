"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Package,
  XCircle,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getOrder } from "@/features/orders/api/orders.api";
import { Order } from "@/features/orders/types/order.types";
import { payForOrder } from "@/features/payments/utils/payForOrder";
import { formatPrice } from "@/features/products/utils/format";
import { useT } from "@/features/i18n/context/LanguageContext";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import { ApiError } from "@/lib/api";
import { SpinnerBlock } from "@/components/ui/spinner";

// How long to keep asking whether a payment that Razorpay reported has been
// confirmed by the server, before telling the customer we're still waiting.
const VERIFY_POLL_MS = 3000;
const VERIFY_POLL_MAX = 10;

export default function ThankYouPage() {
  const t = useT();
  const params = useParams<{ orderId: string }>();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // What happened in the payment window, as passed on by whoever sent the
  // customer here. The order's own status always wins over this: it's only
  // used to explain *why* an order that isn't paid yet isn't paid.
  const [payment, setPayment] = useState<string | null>(searchParams.get("payment"));
  const [failureReason, setFailureReason] = useState<string | undefined>();
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const pollCount = useRef(0);
  const [pollsExhausted, setPollsExhausted] = useState(false);

  useEffect(() => {
    if (!user) return;

    getOrder(params.orderId)
      .then((res) => setOrder(res.data.order))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Order not found")
      )
      .finally(() => setLoading(false));
  }, [params.orderId, user]);

  const isPending = order?.status === "PENDING_PAYMENT";

  // The payment went through at Razorpay but our own confirmation call didn't
  // come back — the webhook should confirm it within moments, so keep checking.
  useEffect(() => {
    if (!isPending || payment !== "verifying" || pollsExhausted) return;

    const timer = setTimeout(async () => {
      pollCount.current += 1;
      try {
        const res = await getOrder(params.orderId);
        setOrder(res.data.order);
      } catch {
        // Try again on the next tick.
      }
      if (pollCount.current >= VERIFY_POLL_MAX) setPollsExhausted(true);
    }, VERIFY_POLL_MS);

    return () => clearTimeout(timer);
  }, [isPending, payment, pollsExhausted, params.orderId, order]);

  const handleRetry = async () => {
    if (!order) return;

    setRetrying(true);
    setRetryError(null);

    try {
      await payForOrder({
        orderId: order.id,
        user,
        onSettled: async (outcome, reason) => {
          setPayment(outcome);
          setFailureReason(reason);
          pollCount.current = 0;
          setPollsExhausted(false);
          try {
            const res = await getOrder(order.id);
            setOrder(res.data.order);
          } catch {
            // The status shown will catch up on the next load.
          }
        },
      });
    } catch (err) {
      setRetryError(err instanceof ApiError ? err.message : "Could not start payment");
    } finally {
      setRetrying(false);
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <SpinnerBlock />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link
            href={`/login?next=/thank-you/${params.orderId}`}
            className="font-semibold text-brand"
          >
            Sign in
          </Link>{" "}
          to view this order.
        </p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand">{t("thankYou.notFound")}</h1>
        <p className="mt-2 text-ink-500">{error}</p>
      </main>
    );
  }

  // Only a paid order gets the celebratory view. Anything still waiting on
  // payment is explained honestly instead of being dressed up as a success.
  const view = !isPending
    ? "confirmed"
    : payment === "failed"
      ? "failed"
      : payment === "cancelled"
        ? "cancelled"
        : payment === "verifying"
          ? "verifying"
          : "pending";

  const stillVerifying = view === "verifying" && !pollsExhausted;
  const canRetry = isPending && !stillVerifying;

  const heading = {
    confirmed: { icon: CheckCircle2, tone: "bg-green-50 text-green-600", title: t("thankYou.title"), body: t("thankYou.confirmed") },
    failed: { icon: XCircle, tone: "bg-red-50 text-red-600", title: t("thankYou.failedTitle"), body: t("thankYou.failedBody") },
    cancelled: { icon: AlertCircle, tone: "bg-amber-50 text-amber-600", title: t("thankYou.cancelledTitle"), body: t("thankYou.cancelledBody") },
    verifying: {
      icon: stillVerifying ? Loader2 : Clock,
      tone: "bg-amber-50 text-amber-600",
      title: stillVerifying ? t("thankYou.verifyingTitle") : t("thankYou.pendingTitle"),
      body: stillVerifying ? t("thankYou.verifyingBody") : t("thankYou.stillPending"),
    },
    pending: { icon: Clock, tone: "bg-amber-50 text-amber-600", title: t("thankYou.pendingTitle"), body: t("thankYou.pendingBody") },
  }[view];

  const Icon = heading.icon;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${heading.tone.split(" ")[0]}`}
        >
          <Icon
            className={`h-9 w-9 ${heading.tone.split(" ")[1]} ${stillVerifying ? "animate-spin" : ""}`}
          />
        </div>
        <h1 className="mt-4 text-3xl font-bold text-brand">{heading.title}</h1>
        <p className="mt-2 text-ink-500">{heading.body}</p>

        {view === "failed" && (
          <>
            {failureReason && (
              <p className="mt-2 text-sm text-ink-600">
                {t("thankYou.reasonLabel")}: {failureReason}
              </p>
            )}
            <p className="mt-2 text-sm text-ink-500">{t("thankYou.moneyNote")}</p>
          </>
        )}
      </div>

      {retryError && (
        <p className="mt-6 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {retryError}
        </p>
      )}

      <Card className="mt-8 rounded-2xl border border-ink-200 p-6">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-semibold text-ink-800">
            <Package className="h-5 w-5 text-brand" /> {order.orderNumber}
          </p>
          <p className="font-bold text-ink-800">{formatPrice(order.total)}</p>
        </div>
        <ul className="mt-4 space-y-1 text-sm text-ink-600">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <span>
                {item.productName} ({item.variantLabel}) x{item.quantity}
              </span>
              <span>{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          {canRetry && (
            <Button
              onClick={handleRetry}
              disabled={retrying}
              className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
            >
              {t("thankYou.tryAgain")}
            </Button>
          )}
          <Link
            href={`/orders/${order.id}`}
            className={buttonVariants({ variant: "outline", className: "rounded-xl" })}
          >
            {t("thankYou.viewOrder")}
          </Link>
          <Link
            href="/products"
            className={buttonVariants({ variant: "outline", className: "rounded-xl" })}
          >
            {t("cart.continueShopping")}
          </Link>
        </div>
      </Card>

      {view === "confirmed" && (
        <div className="mt-6">
          <ReviewForm orderId={order.id} orderNumber={order.orderNumber} />
        </div>
      )}
    </main>
  );
}
