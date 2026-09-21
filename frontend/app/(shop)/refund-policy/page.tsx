import Link from "next/link";

import { COMPANY } from "@/lib/company";

export const metadata = {
  title: "Refund & Cancellation Policy | JBM Buildcare Products",
};

const LAST_UPDATED = "21 September 2026";

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-brand">
        Refund &amp; Cancellation Policy
      </h1>
      <p className="mt-1 text-sm text-ink-400">
        Last updated: {LAST_UPDATED}
      </p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-ink-600">
        <p>
          This policy applies to orders placed through our website and our
          Android app, which work in exactly the same way. It forms part of our{" "}
          <Link href="/terms" className="text-brand hover:underline">
            Terms &amp; Conditions
          </Link>
          .
        </p>

        <section>
          <h2 className="text-base font-semibold text-ink-800">1. Order Cancellation</h2>
          <p className="mt-2">
            You may cancel an order yourself, free of charge, from your
            Orders page at any time while it is in{" "}
            <span className="font-medium">Payment Pending</span> or{" "}
            <span className="font-medium">Confirmed</span> status — that is,
            any time before we begin processing it for dispatch. Once an
            order has moved to Processing or Shipped, self-service
            cancellation is no longer available; contact us and we will do
            our best to accommodate a cancellation if dispatch has not yet
            occurred. An order that has been delivered cannot be cancelled;
            see sections 5 and 6 for returns.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">2. Refunds for Cancelled Orders</h2>
          <p className="mt-2">
            If you paid online and cancel before dispatch, we will refund the
            full amount to your original payment method (as processed
            through our payment partner, Razorpay). Refunds are reviewed and
            initiated by our team and typically reach your original payment
            method within 5–7 business days of approval, though your bank or
            UPI provider may take a few additional days to reflect the
            credit. We will email you when your refund has been processed. If
            you cancel an order that was never paid for, there is nothing to
            refund.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">3. Orders We Cancel</h2>
          <p className="mt-2">
            We may have to cancel an order — for example if an item turns out
            to be out of stock, if we cannot deliver to your address, if we
            suspect fraud, or if a product was listed at a manifestly
            incorrect price. If we cancel an order you have paid for, we will
            refund you in full, in the same way and within the same time as
            described in section 2, and we will tell you why.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">4. Payment Problems</h2>
          <p className="mt-2">
            An order is confirmed only when your payment succeeds. If a
            payment fails or you close the payment window, your order stays as
            Payment Pending and you can try again or cancel it; nothing has
            been charged for it.
          </p>
          <p className="mt-2">
            If money has left your account but your order still shows Payment
            Pending, please wait a few minutes and refresh, because
            confirmation can be delayed by your bank. Amounts debited for a
            payment that did not complete are normally returned to you
            automatically by your bank or payment provider within a few
            business days. If yours is not, contact us with your order number
            and the payment reference from your bank or UPI app, and we will
            check the payment with Razorpay and refund you if it was received
            for an order that was not confirmed.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">5. Damaged, Defective, or Incorrect Items</h2>
          <p className="mt-2">
            If an item arrives damaged, defective, or different from what you
            ordered, please contact us within 48 hours of delivery with your
            order number and photos of the item and packaging. We will
            arrange a replacement or a full refund at no cost to you, as
            appropriate.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">6. Non-Returnable Items</h2>
          <p className="mt-2">
            Because our products are industrial and construction chemicals
            (bonding agents, plasters, wall putty, adhesives, and similar
            goods), once a container has been opened or the product has been
            used, it cannot be resold and is not eligible for return or
            exchange for reasons other than those covered under section 5
            above. We are unable to accept &quot;change of mind&quot; returns
            once an order has been delivered.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">7. How to Request a Cancellation or Refund</h2>
          <p className="mt-2">
            For anything not covered by the self-service cancellation option,
            contact us with your order number and we will respond promptly:
          </p>
          <div className="mt-3 rounded-xl border border-ink-200 bg-ink-50 p-4">
            <p>
              Email:{" "}
              <a href={COMPANY.emailHref} className="text-brand hover:underline">
                {COMPANY.emailDisplay}
              </a>
            </p>
            <p>
              Phone:{" "}
              <a href={COMPANY.phoneHref} className="text-brand hover:underline">
                {COMPANY.phoneDisplay}
              </a>
            </p>
          </div>
          <p className="mt-3">
            If you are not satisfied with our response, you can take the
            matter to our Grievance Officer, {COMPANY.grievanceOfficer}, at the
            same contact details. We will acknowledge your complaint within 48
            hours and resolve it within one month. Your rights as a consumer
            under the Consumer Protection Act, 2019 are not affected by this
            policy.
          </p>
        </section>
      </div>
    </main>
  );
}
