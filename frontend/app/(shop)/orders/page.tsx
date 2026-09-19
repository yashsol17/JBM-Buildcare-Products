"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CreditCard, Package, RotateCcw, Search } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import { buyAgain, listOrders } from "@/features/orders/api/orders.api";
import { Order, OrderStatus } from "@/features/orders/types/order.types";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
} from "@/features/orders/utils/statusBadge";
import { formatPrice } from "@/features/products/utils/format";
import { payForOrder } from "@/features/payments/utils/payForOrder";
import { listQuoteRequests } from "@/features/quotes/api/quotes.api";
import { QuoteRequest } from "@/features/quotes/types/quote.types";
import {
  QUOTE_STATUS_LABELS,
  QUOTE_STATUS_STYLES,
} from "@/features/quotes/utils/statusBadge";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import OrderListSkeleton from "@/features/orders/components/OrderListSkeleton";

export default function OrdersPage() {
  const t = useT();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { refetch: refetchCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  // Blocks the whole page on first load only; subsequent search/filter
  // refetches use `loading` for the inline section skeleton instead, so
  // typing in the search box doesn't unmount the input itself.
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [buyingAgainId, setBuyingAgainId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");

  useEffect(() => {
    if (!user) return;

    const timeout = setTimeout(() => {
      setLoading(true);
      listOrders({
        search: search || undefined,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        limit: 100,
      })
        .then((res) => setOrders(res.items))
        .catch((err) =>
          setError(err instanceof ApiError ? err.message : "Failed to load orders")
        )
        .finally(() => {
          setLoading(false);
          setInitialLoading(false);
        });
    }, 300);

    return () => clearTimeout(timeout);
  }, [user, search, statusFilter]);

  useEffect(() => {
    if (!user) return;

    listQuoteRequests()
      .then((res) => setQuotes(res.data.quotes))
      .catch(() => setQuotes([]));
  }, [user]);

  const handleBuyAgain = async (orderId: string) => {
    setError(null);
    setBuyingAgainId(orderId);

    try {
      await buyAgain(orderId);
      await refetchCart();
      router.push("/cart");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add items to cart");
    } finally {
      setBuyingAgainId(null);
    }
  };

  const handlePayNow = async (orderId: string) => {
    setError(null);
    setPayingId(orderId);

    try {
      await payForOrder({
        orderId,
        user,
        onSettled: async (outcome) => {
          await refetchCart();
          if (outcome === "success" || outcome === "verifying") {
            router.push(`/orders/${orderId}?new=1`);
          } else if (outcome === "failed") {
            setError(t("payment.failedBanner"));
          }
        },
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start payment");
    } finally {
      setPayingId(null);
    }
  };

  if (authLoading || (user && initialLoading)) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-bold text-brand">{t("orders.title")}</h1>
        <OrderListSkeleton />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link href="/login?next=/orders" className="font-semibold text-brand">
            {t("nav.signIn")}
          </Link>{" "}
          {t("orders.signInToSee")}
        </p>
      </main>
    );
  }

  const hasQuotes = quotes.length > 0;
  const hasActiveFilter = search.trim().length > 0 || statusFilter !== "ALL";

  const ordersSection = (
    <div>
      <h1 className="text-2xl font-bold text-brand">{t("orders.title")}</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("orders.searchByNumber")}
            className="h-10 rounded-xl pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "ALL")}
          className="h-10 rounded-xl border border-ink-200 px-3 text-sm text-ink-700"
        >
          <option value="ALL">{t("status.all")}</option>
          {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((status) => (
            <option key={status} value={status}>
              {t(`status.${status}`)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <OrderListSkeleton />
      ) : orders.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100">
            {hasActiveFilter ? (
              <Search className="h-7 w-7 text-ink-300" />
            ) : (
              <Package className="h-7 w-7 text-ink-300" />
            )}
          </div>
          {hasActiveFilter ? (
            <p className="mt-4 text-ink-400">{t("orders.noMatch")}</p>
          ) : (
            <>
              <p className="mt-4 text-ink-400">{t("orders.noneYet")}</p>
              <Link
                href="/products"
                className="mt-2 font-semibold text-brand hover:underline"
              >
                {t("orders.browseProducts")}
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl border border-ink-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <Link href={`/orders/${order.id}`} className="flex-1 hover:opacity-80">
                <p className="font-medium text-ink-800">{order.orderNumber}</p>
                <p className="text-sm text-ink-500">
                  {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                  {order.items.length} item(s)
                </p>
              </Link>
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[order.status]}`}
                >
                  {t(`status.${order.status}`)}
                </span>
                <p className="font-semibold text-ink-800">
                  {formatPrice(order.total)}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={buyingAgainId === order.id}
                  onClick={() => handleBuyAgain(order.id)}
                  className="rounded-xl"
                >
                  <RotateCcw className="mr-1 h-3.5 w-3.5" />
                  {buyingAgainId === order.id ? t("orders.buyingAgain") : t("orders.buyAgain")}
                </Button>
                {order.status === "PENDING_PAYMENT" && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={payingId === order.id}
                    onClick={() => handlePayNow(order.id)}
                    className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
                  >
                    <CreditCard className="mr-1 h-3.5 w-3.5" />
                    {payingId === order.id ? t("orders.opening") : t("orders.payNow")}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <main
      className={`mx-auto px-4 py-10 ${hasQuotes ? "max-w-6xl" : "max-w-4xl"}`}
    >
      {hasQuotes ? (
        <div className="grid gap-10 md:grid-cols-2">
          {ordersSection}

          <div>
            <h2 className="text-2xl font-bold text-brand">
              {t("orders.bulkQuotes")}
            </h2>
            <div className="mt-8 space-y-3">
              {quotes.map((quote) => (
                <Card
                  key={quote.id}
                  className="flex flex-col gap-3 rounded-2xl border border-ink-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-ink-800">
                      {t("orders.itemsRequested", { count: quote.items.length })}
                    </p>
                    <p className="text-sm text-ink-500">
                      {new Date(quote.createdAt).toLocaleDateString()}
                      {quote.companyName ? ` · ${quote.companyName}` : ""}
                    </p>
                  </div>
                  <span
                    className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${QUOTE_STATUS_STYLES[quote.status]}`}
                  >
                    {QUOTE_STATUS_LABELS[quote.status]}
                  </span>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : (
        ordersSection
      )}
    </main>
  );
}
