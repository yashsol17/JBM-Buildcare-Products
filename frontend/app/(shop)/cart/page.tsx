"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FileText, Package, ShoppingCart, Sparkle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import BackButton from "@/components/ui/back-button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import Tooltip from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/context/AuthContext";
import SignInPrompt from "@/features/auth/components/SignInPrompt";
import { useCart } from "@/features/cart/context/CartContext";
import { formatPrice, formatVariantLabel, getEffectivePrice } from "@/features/products/utils/format";
import { createQuoteRequest } from "@/features/quotes/api/quotes.api";
import CartSkeleton from "@/features/cart/components/CartSkeleton";
import CartCrossSell from "@/features/cart/components/CartCrossSell";
import { ApiError } from "@/lib/api";
import { useLanguage } from "@/features/i18n/context/LanguageContext";

export default function CartPage() {
  const { t, language } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const { cart, loading, updateItem, removeItem, isGuestCart } = useCart();
  // Which account-only action a guest just tried, so the prompt can name it.
  const [gatedAction, setGatedAction] = useState<string | null>(null);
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
        t("cart.quoteSent")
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
        <h1 className="text-2xl font-bold text-brand">{t("cart.title")}</h1>
        <CartSkeleton />
      </main>
    );
  }

  const items = cart?.items ?? [];
  const total = items.reduce(
    (sum, item) =>
      sum +
      getEffectivePrice(item.variant.price, item.variant.discountPercent, item.variant.discountAmount) *
        item.quantity,
    0
  );
  const hasOutOfStockItem = items.some(
    (item) => item.quantity > item.variant.stock || !item.variant.isActive
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <BackButton href="/products" label={t("cart.continueShopping")} className="mb-4" />
      <h1 className="text-2xl font-bold text-brand">{t("cart.title")}</h1>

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
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100">
            <ShoppingCart className="h-7 w-7 text-ink-300" />
          </div>
          <p className="mt-4 text-ink-400">{t("cart.empty")}</p>
          <Link
            href="/products"
            className="mt-2 font-semibold text-brand hover:underline"
          >
            {t("orders.browseProducts")}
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
                  // Card's own base is `flex flex-col` — flex-row has to be
                  // explicit or this stacks and centers instead of sitting
                  // as a row (thumbnail, details, stepper, price, remove).
                  className="flex-row items-center gap-4 rounded-2xl border border-ink-200 p-4"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-50">
                    {image ? (
                      <Image
                        src={image.url}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-300">
                        <Package className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      className="font-medium text-ink-800 hover:text-brand"
                    >
                      {item.variant.product.name}
                    </Link>
                    <p className="text-sm text-ink-500">
                      {formatVariantLabel(item.variant.unit, item.variant.value, language)}
                    </p>
                    {outOfStock && (
                      <p className="text-xs font-medium text-destructive">
                        {item.variant.stock === 0
                          ? "Out of stock"
                          : "Limited stock — reduce quantity"}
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

                  <div className="w-24 text-right">
                    <p className="font-semibold text-ink-800">
                      {formatPrice(
                        getEffectivePrice(item.variant.price, item.variant.discountPercent, item.variant.discountAmount) *
                          item.quantity
                      )}
                    </p>
                    {Boolean(item.variant.discountPercent) && (
                      <p className="text-xs text-ink-400 line-through">
                        {formatPrice(parseFloat(item.variant.price) * item.quantity)}
                      </p>
                    )}
                  </div>

                  <Tooltip content={t("cart.removeItem")}>
                    <button
                      type="button"
                      disabled={busyItemId === item.id}
                      onClick={() => handleRemove(item.id)}
                      aria-label={t("cart.removeItem")}
                      className="text-ink-400 hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </Card>
              );
            })}
          </div>

          <Card className="h-fit rounded-2xl border border-ink-200 p-6">
            <h2 className="text-lg font-semibold text-ink-700">{t("cart.summary")}</h2>
            <div className="mt-4 flex justify-between text-ink-600">
              <span>{t("common.total")}</span>
              <span className="font-bold text-ink-800">{formatPrice(total)}</span>
            </div>

            {hasOutOfStockItem && (
              <p className="mt-3 text-sm text-destructive">
                {t("cart.outOfStockWarning")}
              </p>
            )}

            {/* Same rotating-aura treatment as the product page's Add to
                Cart button (see globals.css .cta-aura/.cta-sparkle) — only
                while actually clickable, since a glowing disabled button
                would be a mixed signal. */}
            <div className="relative isolate mt-4">
              {!hasOutOfStockItem && (
                <>
                  <span className="cta-aura" aria-hidden="true" />
                  <Sparkle
                    className="cta-sparkle absolute -right-1 -top-1.5 z-10 h-4 w-4 fill-white text-white"
                    aria-hidden="true"
                  />
                  <Sparkle
                    className="cta-sparkle absolute -bottom-1 -left-1 z-10 h-3 w-3 fill-white text-white"
                    style={{ animationDelay: "1.1s" }}
                    aria-hidden="true"
                  />
                </>
              )}
              {isGuestCart ? (
                <Button
                  disabled={hasOutOfStockItem}
                  onClick={() => setGatedAction(t("auth.actionPlaceOrder"))}
                  className="h-12 w-full rounded-full bg-brand-solid hover:bg-brand-solid-hover"
                >
                  {t("cart.checkout")}
                </Button>
              ) : (
                <Link href="/checkout">
                  <Button
                    disabled={hasOutOfStockItem}
                    className="h-12 w-full rounded-full bg-brand-solid hover:bg-brand-solid-hover"
                  >
                    {t("cart.checkout")}
                  </Button>
                </Link>
              )}
            </div>

            {!showQuoteForm ? (
              <Button
                variant="outline"
                onClick={() =>
                  isGuestCart
                    ? setGatedAction(t("auth.actionBulkQuote"))
                    : setShowQuoteForm(true)
                }
                className="mt-2 h-11 w-full rounded-xl"
              >
                <FileText className="mr-1 h-4 w-4" /> {t("cart.bulkQuote")}
              </Button>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="mt-4 space-y-3 border-t border-ink-100 pt-4">
                <p className="text-sm font-medium text-ink-700">
                  {t("cart.quoteHeading")}
                </p>

                {quoteError && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {quoteError}
                  </p>
                )}

                <div className="space-y-1">
                  <Label htmlFor="contactName">{t("contact.yourName")}</Label>
                  <Input
                    id="contactName"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contactPhone">{t("contact.phone")}</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder={t("auth.phonePlaceholder")}
                    required
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="contactEmail">{t("contact.email")}</Label>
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
                  <Label htmlFor="companyName">{t("cart.company")}</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="h-9 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="quoteNotes">{t("cart.notes")}</Label>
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
                    className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover"
                  >
                    {submittingQuote ? t("contact.sending") : t("cart.sendRequest")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submittingQuote}
                    onClick={() => setShowQuoteForm(false)}
                    className="rounded-lg"
                  >
                    {t("common.cancel")}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}

      {items.length > 0 && <CartCrossSell items={items} />}

      <SignInPrompt
        open={gatedAction !== null}
        onClose={() => setGatedAction(null)}
        action={gatedAction ?? ""}
        next="/checkout"
      />
    </main>
  );
}
