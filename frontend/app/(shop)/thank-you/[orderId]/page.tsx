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
import ReviewForm from "@/features/reviews/components/ReviewForm";
import { ApiError } from "@/lib/api";

export default function ThankYouPage() {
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
      <main className="mx-auto max-w-2xl px-4 py-16 text-center text-slate-400">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-slate-500">
          <Link
            href={`/login?next=/thank-you/${params.orderId}`}
            className="font-semibold text-[#214B8F]"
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
        <h1 className="text-2xl font-bold text-[#214B8F]">Order not found</h1>
        <p className="mt-2 text-slate-500">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 className="h-9 w-9 text-green-600" />
        </div>
        <h1 className="mt-4 text-3xl font-bold text-[#214B8F]">Thank You!</h1>
        <p className="mt-2 text-slate-500">
          {order.status === "PENDING_PAYMENT"
            ? "We've received your order and are waiting on payment confirmation."
            : "Your order is confirmed and on its way."}
        </p>
      </div>

      <Card className="mt-8 rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-semibold text-slate-800">
            <Package className="h-5 w-5 text-[#214B8F]" /> {order.orderNumber}
          </p>
          <p className="font-bold text-slate-800">{formatPrice(order.total)}</p>
        </div>
        <ul className="mt-4 space-y-1 text-sm text-slate-600">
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
            View Order Details
          </Link>
          <Link
            href="/products"
            className={buttonVariants({ variant: "outline", className: "rounded-xl" })}
          >
            Continue Shopping
          </Link>
        </div>
      </Card>

      <div className="mt-6">
        <ReviewForm orderId={order.id} orderNumber={order.orderNumber} />
      </div>
    </main>
  );
}
