"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FileText, Package, ShoppingCart, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import BackButton from "@/components/ui/back-button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import Tooltip from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import { formatPrice, formatVariantLabel } from "@/features/products/utils/format";
import { createQuoteRequest } from "@/features/quotes/api/quotes.api";
import CartSkeleton from "@/features/cart/components/CartSkeleton";
import CartCrossSell from "@/features/cart/components/CartCrossSell";
import { ApiError } from "@/lib/api";

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { cart, loading, updateItem, removeItem } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteSuccess, setQuoteSuccess] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    // Seed the quote form once auth resolves; guarded so it never
    // overwrites something the user already typed.
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContactName((prev) => prev || `${user.firstName} ${user.lastName}`);
    setContactEmail((prev) => prev || user.email);
  }, [user]);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingQuote(true);
    setQuoteError(null);
    setQuoteSuccess(null);

    try {
      await createQuoteRequest({
        contactName,
        contactPhone,
        contactEmail,
        companyName: companyName || undefined,
        notes: quoteNotes || undefined,
      });
      setQuoteSuccess(
        "Your quote request has been sent — we'll get back to you soon."
      );
      setShowQuoteForm(false);
      setQuoteNotes("");
    } catch (err) {
      setQuoteError(
        err instanceof ApiError ? err.message : "Could not send quote request"
      );
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleQuantityChange = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    setError(null);
    setBusyItemId(itemId);
    try {
      await updateItem(itemId, quantity);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update quantity");
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemove = async (itemId: string) => {
    setError(null);
    setBusyItemId(itemId);
    try {
      await removeItem(itemId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove item");
    } finally {
      setBusyItemId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-bold text-[#214B8F]">Your Cart</h1>
        <CartSkeleton />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#214B8F]">Your Cart</h1>
        <p className="mt-3 text-slate-500">
          <Link href="/login?next=/cart" className="font-semibold text-[#214B8F]">
            Sign in
          </Link>{" "}
          to view your cart.
        </p>
      </main>
    );
  }

  const items = cart?.items ?? [];
  const total = items.reduce(
    (sum, item) => sum + parseFloat(item.variant.price) * item.quantity,
    0
  );
  const hasOutOfStockItem = items.some(
    (item) => item.quantity > item.variant.stock || !item.variant.isActive
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackButton href="/products" label="Continue Shopping" className="mb-4" />
      <h1 className="text-2xl font-bold text-[#214B8F]">Your Cart</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {quoteSuccess && (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
          {quoteSuccess}
        </p>
      )}

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <ShoppingCart className="h-7 w-7 text-slate-300" />
          </div>
          <p className="mt-4 text-slate-400">Your cart is empty.</p>
          <Link
            href="/products"
            className="mt-2 font-semibold text-[#214B8F] hover:underline"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="space-y-4 md:col-span-2">
            {items.map((item) => {
              const image = item.variant.product.images[0];
              const outOfStock =
                item.quantity > item.variant.stock || !item.variant.isActive;

              return (
                <Card
                  key={item.id}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                    {image ? (
                      <Image
                        src={image.url}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300">
                        <Package className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      className="font-medium text-slate-800 hover:text-[#214B8F]"
                    >
                      {item.variant.product.name}
                    </Link>
                    <p className="text-sm text-slate-500">
                      {formatVariantLabel(item.variant.unit, item.variant.value)}
                    </p>
                    {outOfStock && (
                      <p className="text-xs font-medium text-destructive">
                        Only {item.variant.stock} left in stock
                      </p>
                    )}
                  </div>

                  <QuantityStepper
                    value={item.quantity}
                    min={1}
                    max={Math.max(item.variant.stock, 1)}
                    disabled={busyItemId === item.id}
                    onChange={(next) => handleQuantityChange(item.id, next)}
                  />

                  <p className="w-20 text-right font-semibold text-slate-800">
                    {formatPrice(parseFloat(item.variant.price) * item.quantity)}
                  </p>

                  <Tooltip content="Remove from cart">
                    <button
                      type="button"
                      disabled={busyItemId === item.id}
                      onClick={() => handleRemove(item.id)}
                      aria-label="Remove from cart"
                      className="text-slate-400 hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </Card>
              );
            })}
          </div>

          <Card className="h-fit rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-700">Summary</h2>
            <div className="mt-4 flex justify-between text-slate-600">
              <span>Total</span>
              <span className="font-bold text-slate-800">{formatPrice(total)}</span>
            </div>

            {hasOutOfStockItem && (
              <p className="mt-3 text-sm text-destructive">
                Update or remove out-of-stock items before checking out.
              </p>
            )}

            <Link href="/checkout">
              <Button
                disabled={hasOutOfStockItem}
                className="mt-4 h-12 w-full rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
              >
                Proceed to Checkout
              </Button>
            </Link>

            {!showQuoteForm ? (
              <Button
                variant="outline"
                onClick={() => setShowQuoteForm(true)}
                className="mt-2 h-11 w-full rounded-xl"
              >
                <FileText className="mr-1 h-4 w-4" /> Request a Bulk Quote
              </Button>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                <p className="text-sm font-medium text-slate-700">
                  Request pricing for these items
                </p>

                {quoteError && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {quoteError}
                  </p>
                )}

                <div className="space-y-1">
                  <Label htmlFor="contactName">Your Name</Label>
                  <Input
                    id="contactName"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contactPhone">Phone</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    required
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contactEmail">Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    required
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="companyName">Company (optional)</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="quoteNotes">Notes (optional)</Label>
                  <Textarea
                    id="quoteNotes"
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    rows={3}
                    className="rounded-lg"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={submittingQuote}
                    className="rounded-lg bg-[#214B8F] hover:bg-[#173A70]"
                  >
                    {submittingQuote ? "Sending..." : "Send Request"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submittingQuote}
                    onClick={() => setShowQuoteForm(false)}
                    className="rounded-lg"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}

      {items.length > 0 && <CartCrossSell items={items} />}
    </main>
  );
}
