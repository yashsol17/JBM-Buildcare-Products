"use client";

import { useEffect, useState } from "react";
import { Mail, ShoppingCart } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { listAbandonedCarts, sendCartReminder } from "../api/crm.api";
import { AbandonedCart } from "../types/crm.types";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function AbandonedCartsPanel() {
  const [carts, setCarts] = useState<AbandonedCart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const load = () => {
    setLoading(true);
    listAbandonedCarts()
      .then((res) => setCarts(res.data.carts))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load abandoned carts")
      )
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSend = async (cartId: string) => {
    setSendingId(cartId);
    setFeedback((prev) => ({ ...prev, [cartId]: "" }));
    try {
      await sendCartReminder(cartId);
      setFeedback((prev) => ({ ...prev, [cartId]: "Reminder sent" }));
      setCarts((prev) =>
        prev.map((c) =>
          c.id === cartId
            ? {
                ...c,
                reminderSentAt: new Date().toISOString(),
                reminderCount: c.reminderCount + 1,
                canSendReminder: false,
              }
            : c
        )
      );
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [cartId]: err instanceof ApiError ? err.message : "Could not send reminder",
      }));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <ShoppingCart className="h-5 w-5 text-brand" /> Abandoned Carts
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        Carts left untouched for 24+ hours. A reminder email goes out automatically
        (3h after abandonment, then 24h and 48h later — 3 max), or send one yourself below.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : carts.length === 0 ? (
          <p className="text-sm text-ink-400">No abandoned carts right now.</p>
        ) : (
          <div className="space-y-3">
            {carts.map((cart) => (
              <div
                key={cart.id}
                className="rounded-xl border border-ink-200 p-4 sm:flex sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-ink-800">
                    {cart.user.firstName} {cart.user.lastName}
                    <span className="ml-2 text-xs font-normal text-ink-400">
                      {cart.user.email}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-ink-500">
                    {cart.itemCount} item{cart.itemCount === 1 ? "" : "s"} ·{" "}
                    {formatPrice(cart.estimatedValue)} · left{" "}
                    {new Date(cart.updatedAt).toLocaleDateString()}
                  </p>
                  <p className="mt-1 text-xs text-ink-400">
                    {cart.items.map((i) => `${i.productName} (${i.variantLabel}) x${i.quantity}`).join(", ")}
                  </p>
                  {cart.reminderSentAt && (
                    <p className="mt-1 text-xs text-ink-400">
                      Last reminder sent {new Date(cart.reminderSentAt).toLocaleString()} ·{" "}
                      {cart.reminderCount}/3 sent
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2 sm:mt-0">
                  {feedback[cart.id] && (
                    <span
                      className={`text-xs ${
                        feedback[cart.id] === "Reminder sent"
                          ? "text-green-700"
                          : "text-destructive"
                      }`}
                    >
                      {feedback[cart.id]}
                    </span>
                  )}
                  <Button
                    size="sm"
                    disabled={!cart.canSendReminder || sendingId === cart.id}
                    onClick={() => handleSend(cart.id)}
                    className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover"
                  >
                    <Mail className="mr-1.5 h-4 w-4" />
                    {sendingId === cart.id
                      ? "Sending..."
                      : cart.canSendReminder
                        ? "Send Reminder"
                        : "Sent Recently"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
