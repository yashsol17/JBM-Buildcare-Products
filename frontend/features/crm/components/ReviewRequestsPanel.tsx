"use client";

import { useEffect, useState } from "react";
import { MessageSquareHeart } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { listPendingReviewRequests, sendReviewRequest } from "../api/crm.api";
import { PendingReviewRequest } from "../types/crm.types";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function ReviewRequestsPanel() {
  const [orders, setOrders] = useState<PendingReviewRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  useEffect(() => {
    listPendingReviewRequests()
      .then((res) => setOrders(res.data.orders))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load review requests")
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSend = async (orderId: string) => {
    setSendingId(orderId);
    setFeedback((prev) => ({ ...prev, [orderId]: "" }));
    try {
      await sendReviewRequest(orderId);
      setSentIds((prev) => new Set(prev).add(orderId));
      setFeedback((prev) => ({ ...prev, [orderId]: "Sent" }));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [orderId]: err instanceof ApiError ? err.message : "Could not send",
      }));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <MessageSquareHeart className="h-5 w-5 text-brand" /> Review Requests
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        Orders delivered 7+ days ago that haven&apos;t received a feedback request yet.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : orders.length === 0 ? (
          <p className="text-sm text-ink-400">Nothing due right now.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const isSent = sentIds.has(order.orderId);
              return (
                <div
                  key={order.orderId}
                  className="rounded-xl border border-ink-200 p-4 sm:flex sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-ink-800">
                      {order.orderNumber}
                      <span className="ml-2 text-xs font-normal text-ink-400">
                        {order.user.firstName} {order.user.lastName} · {order.user.email}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-ink-500">
                      {formatPrice(order.total)} · delivered{" "}
                      {new Date(order.deliveredAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2 sm:mt-0">
                    {feedback[order.orderId] && (
                      <span
                        className={`text-xs ${
                          feedback[order.orderId] === "Sent"
                            ? "text-green-700"
                            : "text-destructive"
                        }`}
                      >
                        {feedback[order.orderId]}
                      </span>
                    )}
                    <Button
                      size="sm"
                      disabled={isSent || sendingId === order.orderId}
                      onClick={() => handleSend(order.orderId)}
                      className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover"
                    >
                      {sendingId === order.orderId
                        ? "Sending..."
                        : isSent
                          ? "Sent"
                          : "Send Request"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
