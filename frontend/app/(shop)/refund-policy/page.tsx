export const metadata = {
  title: "Refund & Cancellation Policy | JBM Buildcare Products",
};

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[#214B8F]">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="mt-1 text-sm text-slate-400">Last updated: 7 August 2026</p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-600">
        <section>
          <h2 className="text-base font-semibold text-slate-800">1. Order Cancellation</h2>
          <p className="mt-2">
            You may cancel an order yourself, free of charge, from your
            Orders page at any time while it is in{" "}
            <span className="font-medium">Payment Pending</span> or{" "}
            <span className="font-medium">Confirmed</span> status — that is,
            any time before we begin processing it for dispatch. Once an
            order has moved to Processing or Shipped, self-service
            cancellation is no longer available; contact us and we will do
            our best to accommodate a cancellation if dispatch has not yet
            occurred.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">2. Refunds for Cancelled Orders</h2>
          <p className="mt-2">
            If you paid online and cancel before dispatch, we will refund the
            full amount to your original payment method (as processed
            through our payment partner, Razorpay). Refunds are reviewed and
            initiated by our team and typically reach your original payment
            method within 5–7 business days of approval, though your bank or
            UPI provider may take a few additional days to reflect the
            credit. If you chose Pay Later and cancel before payment, there
            is nothing to refund.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">3. Damaged, Defective, or Incorrect Items</h2>
          <p className="mt-2">
            If an item arrives damaged, defective, or different from what you
            ordered, please contact us within 48 hours of delivery with your
            order number and photos of the item and packaging. We will
            arrange a replacement or a full refund at no cost to you, as
            appropriate.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">4. Non-Returnable Items</h2>
          <p className="mt-2">
            Because our products are industrial and construction chemicals
            (bonding agents, plasters, wall putty, adhesives, and similar
            goods), once a container has been opened or the product has been
            used, it cannot be resold and is not eligible for return or
            exchange for reasons other than those covered under Section 3
            above. We are unable to accept &quot;change of mind&quot; returns
            once an order has been delivered.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">5. How to Request a Cancellation or Refund</h2>
          <p className="mt-2">
            For anything not covered by the self-service cancellation option,
            contact us at{" "}
            <span className="font-medium text-slate-700">[Support Email Address]</span>{" "}
            or <span className="font-medium text-slate-700">[Support Phone Number]</span>{" "}
            with your order number, and we will respond promptly.
          </p>
        </section>
      </div>
    </main>
  );
}
