"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Radio, RadioGroup } from "@/components/ui/radio";
import BackButton from "@/components/ui/back-button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import { listAddresses } from "@/features/addresses/api/addresses.api";
import { Address } from "@/features/addresses/types/address.types";
import AddressForm, {
  AddressFormData,
} from "@/features/addresses/components/AddressForm";
import { checkout } from "@/features/orders/api/orders.api";
import { PaymentMethod } from "@/features/orders/types/order.types";
import { useLanguage } from "@/features/i18n/context/LanguageContext";
import { payForOrder } from "@/features/payments/utils/payForOrder";
import {
  formatPrice,
  formatVariantLabel,
} from "@/features/products/utils/format";
import { ApiError } from "@/lib/api";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function CheckoutPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { cart, loading: cartLoading, refetch: refetchCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ONLINE");
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) return;

    listAddresses()
      .then((res) => {
        setAddresses(res.data.addresses);
        const defaultAddr =
          res.data.addresses.find((a) => a.isDefault) ?? res.data.addresses[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
        } else {
          setAddingNew(true);
        }
      })
      .catch(() => setAddingNew(true))
      .finally(() => setAddressesLoading(false));
  }, [user]);

  const items = cart?.items ?? [];
  const total = items.reduce(
    (sum, item) => sum + parseFloat(item.variant.price) * item.quantity,
    0
  );

  const startOnlinePayment = async (orderId: string) => {
    await payForOrder({
      orderId,
      user,
      onSettled: async () => {
        await refetchCart();
        router.push(`/thank-you/${orderId}`);
      },
    });
  };

  const handlePlaceOrder = async (newAddressData?: AddressFormData) => {
    setError(null);
    setPlacing(true);

    try {
      const res = await checkout({
        addressId: newAddressData ? undefined : selectedAddressId ?? undefined,
        newAddress: newAddressData,
        notes: notes || undefined,
      });

      const order = res.data.order;

      if (paymentMethod === "ONLINE") {
        await startOnlinePayment(order.id);
      } else {
        await refetchCart();
        router.push(`/thank-you/${order.id}`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  if (authLoading || cartLoading || (user && addressesLoading)) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <SpinnerBlock />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link href="/login?next=/checkout" className="font-semibold text-brand">
            {t("nav.signIn")}
          </Link>{" "}
          {t("checkout.signInToCheckout")}
        </p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100">
          <ShoppingCart className="h-7 w-7 text-ink-300" />
        </div>
        <p className="mt-4 text-ink-500">{t("checkout.emptyCart")}</p>
        <Link
          href="/products"
          className="mt-2 font-semibold text-brand hover:underline"
        >
          {t("orders.browseProducts")}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <BackButton href="/cart" label={t("checkout.backToCart")} className="mb-4" />
      <h1 className="text-2xl font-bold text-brand">{t("checkout.title")}</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card className="rounded-2xl border border-ink-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink-700">
              {t("checkout.deliveryAddress")}
            </h2>

            {!addingNew && addresses.length > 0 && (
              <RadioGroup
                value={selectedAddressId}
                onValueChange={(value) => setSelectedAddressId(value as string)}
                className="space-y-3"
              >
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                      selectedAddressId === addr.id
                        ? "border-brand bg-brand-subtle"
                        : "border-ink-200"
                    }`}
                  >
                    <Radio value={addr.id} className="mt-1" />
                    <div>
                      <p className="font-medium text-ink-800">
                        {addr.fullName}{" "}
                        {addr.isDefault && (
                          <span className="ml-2 text-xs text-brand">
                            {t("profile.default")}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-ink-500">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                        {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-sm text-ink-500">{addr.phone}</p>
                    </div>
                  </label>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddingNew(true)}
                  className="rounded-xl"
                >
                  + {t("checkout.addAddress")}
                </Button>
              </RadioGroup>
            )}

            {addingNew && (
              <AddressForm
                showSaveOption
                submitLabel={t("checkout.useThisAddress")}
                onCancel={addresses.length > 0 ? () => setAddingNew(false) : undefined}
                onSubmit={handlePlaceOrder}
              />
            )}
          </Card>

          <Card className="rounded-2xl border border-ink-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink-700">{t("checkout.payment")}</h2>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              className="space-y-3"
            >
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  paymentMethod === "ONLINE"
                    ? "border-brand bg-brand-subtle"
                    : "border-ink-200"
                }`}
              >
                <Radio value="ONLINE" className="mt-1" />
                <div>
                  <p className="font-medium text-ink-800">{t("checkout.payOnline")}</p>
                  <p className="text-sm text-ink-500">
                    {t("checkout.payOnlineHint")}
                  </p>
                </div>
              </label>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  paymentMethod === "OFFLINE"
                    ? "border-brand bg-brand-subtle"
                    : "border-ink-200"
                }`}
              >
                <Radio value="OFFLINE" className="mt-1" />
                <div>
                  <p className="font-medium text-ink-800">{t("checkout.payLater")}</p>
                  <p className="text-sm text-ink-500">
                    {t("checkout.payLaterHint")}
                  </p>
                </div>
              </label>
            </RadioGroup>
          </Card>

          <Card className="rounded-2xl border border-ink-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink-700">
              {t("checkout.notes")}
            </h2>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={t("checkout.notesPlaceholder")}
              className="rounded-xl"
            />
          </Card>
        </div>

        <Card className="h-fit rounded-2xl border border-ink-200 p-6">
          <h2 className="text-lg font-semibold text-ink-700">{t("checkout.orderSummary")}</h2>
          <div className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-ink-600">
                <span>
                  {item.variant.product.name} (
                  {formatVariantLabel(item.variant.unit, item.variant.value, language)}) x
                  {item.quantity}
                </span>
                <span>
                  {formatPrice(parseFloat(item.variant.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-ink-100 pt-4 font-bold text-ink-800">
            <span>{t("common.total")}</span>
            <span>{formatPrice(total)}</span>
          </div>

          {!addingNew && (
            <Button
              disabled={!selectedAddressId || placing}
              onClick={() => handlePlaceOrder()}
              className="mt-4 h-12 w-full rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
            >
              {placing
                ? t("checkout.placing")
                : paymentMethod === "ONLINE"
                  ? t("checkout.placeOrderPay")
                  : t("checkout.placeOrder")}
            </Button>
          )}
        </Card>
      </div>
    </main>
  );
}
