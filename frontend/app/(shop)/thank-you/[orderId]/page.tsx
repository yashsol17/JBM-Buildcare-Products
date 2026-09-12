"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Package } from "lucide-react";

import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getOrder } from "@/features/orders/api/orders.api";
import { Order } from "@/features/orders/types/order.types";
import { formatPrice } from "@/features/products/utils/format";
import { useT } from "@/features/i18n/context/LanguageContext";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import { ApiError } from "@/lib/api";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function ThankYouPage() {
  const t = useT();
  const params = useParams<{ orderId: string }>();
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    getOrder(params.orderId)
      .then((res) => setOrder(res.data.order))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Order not found")
      )
      .finally(() => setLoading(false));
  }, [params.orderId, user]);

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

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 className="h-9 w-9 text-green-600" />
        </div>
        <h1 className="mt-4 text-3xl font-bold text-brand">{t("thankYou.title")}</h1>
        <p className="mt-2 text-ink-500">
          {order.status === "PENDING_PAYMENT"
            ? t("thankYou.awaitingPayment")
            : t("thankYou.confirmed")}
        </p>
      </div>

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

      <div className="mt-6">
        <ReviewForm orderId={order.id} orderNumber={order.orderNumber} />
      </div>
    </main>
  );
}
