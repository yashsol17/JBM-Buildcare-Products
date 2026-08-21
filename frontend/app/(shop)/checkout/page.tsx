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
import { payForOrder } from "@/features/payments/utils/payForOrder";
import {
  formatPrice,
  formatVariantLabel,
} from "@/features/products/utils/format";
import { ApiError } from "@/lib/api";

export default function CheckoutPage() {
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
      <main className="mx-auto max-w-4xl px-4 py-16 text-center text-slate-400">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-slate-500">
          <Link href="/login?next=/checkout" className="font-semibold text-[#214B8F]">
            Sign in
          </Link>{" "}
          to checkout.
        </p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
          <ShoppingCart className="h-7 w-7 text-slate-300" />
        </div>
        <p className="mt-4 text-slate-500">Your cart is empty.</p>
        <Link
          href="/products"
          className="mt-2 font-semibold text-[#214B8F] hover:underline"
        >
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <BackButton href="/cart" label="Back to Cart" className="mb-4" />
      <h1 className="text-2xl font-bold text-[#214B8F]">Checkout</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <Card className="rounded-2xl border border-slate-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-700">
              Shipping Address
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
                        ? "border-[#214B8F] bg-[#eff4fb]"
                        : "border-slate-200"
                    }`}
                  >
                    <Radio value={addr.id} className="mt-1" />
                    <div>
                      <p className="font-medium text-slate-800">
                        {addr.fullName}{" "}
                        {addr.isDefault && (
                          <span className="ml-2 text-xs text-[#214B8F]">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-slate-500">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                        {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-sm text-slate-500">{addr.phone}</p>
                    </div>
                  </label>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddingNew(true)}
                  className="rounded-xl"
                >
                  + Add a new address
                </Button>
              </RadioGroup>
            )}

            {addingNew && (
              <AddressForm
                showSaveOption
                submitLabel="Use This Address"
                onCancel={addresses.length > 0 ? () => setAddingNew(false) : undefined}
                onSubmit={handlePlaceOrder}
              />
            )}
          </Card>

          <Card className="rounded-2xl border border-slate-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-700">Payment</h2>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              className="space-y-3"
            >
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  paymentMethod === "ONLINE"
                    ? "border-[#214B8F] bg-[#eff4fb]"
                    : "border-slate-200"
                }`}
              >
                <Radio value="ONLINE" className="mt-1" />
                <div>
                  <p className="font-medium text-slate-800">Pay Online Now</p>
                  <p className="text-sm text-slate-500">
                    UPI, cards, netbanking &mdash; via Razorpay. Order is confirmed
                    instantly on successful payment.
                  </p>
                </div>
              </label>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  paymentMethod === "OFFLINE"
                    ? "border-[#214B8F] bg-[#eff4fb]"
                    : "border-slate-200"
                }`}
              >
                <Radio value="OFFLINE" className="mt-1" />
                <div>
                  <p className="font-medium text-slate-800">Pay Later</p>
                  <p className="text-sm text-slate-500">
                    Bank transfer / COD &mdash; we&apos;ll follow up to confirm
                    payment for this order.
                  </p>
                </div>
              </label>
            </RadioGroup>
          </Card>

          <Card className="rounded-2xl border border-slate-200 p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-700">
              Order Notes (optional)
            </h2>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Delivery instructions, preferred time, etc."
              className="rounded-xl"
            />
          </Card>
        </div>

        <Card className="h-fit rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-700">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-slate-600">
                <span>
                  {item.variant.product.name} (
                  {formatVariantLabel(item.variant.unit, item.variant.value)}) x
                  {item.quantity}
                </span>
                <span>
                  {formatPrice(parseFloat(item.variant.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 font-bold text-slate-800">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          {!addingNew && (
            <Button
              disabled={!selectedAddressId || placing}
              onClick={() => handlePlaceOrder()}
              className="mt-4 h-12 w-full rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
            >
              {placing
                ? "Placing Order..."
                : paymentMethod === "ONLINE"
                  ? "Place Order & Pay"
                  : "Place Order"}
            </Button>
          )}
        </Card>
      </div>
    </main>
  );
}
