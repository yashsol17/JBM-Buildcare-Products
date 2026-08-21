import Link from "next/link";

import { COMPANY } from "@/lib/company";

export const metadata = {
  title: "Terms & Conditions | JBM Buildcare Products",
};

const LAST_UPDATED = "16 August 2026";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[#214B8F]">Terms &amp; Conditions</h1>
      <p className="mt-1 text-sm text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-600">
        <p>
          These Terms &amp; Conditions govern your use of this website and any
          purchase you make through it. They are published in accordance with
          the Information Technology Act, 2000, the Consumer Protection Act,
          2019 and the Consumer Protection (E-Commerce) Rules, 2020. Please read
          them carefully — by using this website or placing an order, you agree
          to be bound by them.
        </p>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            1. Who You Are Buying From
          </h2>
          <p className="mt-2">
            This website is owned and operated by {COMPANY.name}, which is the
            seller of the goods listed on it. We are not a marketplace and do
            not sell on behalf of third-party sellers.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Principal place of business: {COMPANY.addressLine1}, {COMPANY.addressLine2}</li>
            <li>GSTIN: {COMPANY.gstin}</li>
            <li>
              Email:{" "}
              <a href={COMPANY.emailHref} className="text-[#214B8F] hover:underline">
                {COMPANY.emailDisplay}
              </a>
            </li>
            <li>
              Phone:{" "}
              <a href={COMPANY.phoneHref} className="text-[#214B8F] hover:underline">
                {COMPANY.phoneDisplay}
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            2. Eligibility and Your Account
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              You must be at least 18 years old and capable of entering into a
              binding contract under the Indian Contract Act, 1872.
            </li>
            <li>
              You agree to give accurate, current and complete information when
              registering, and to keep it up to date.
            </li>
            <li>
              You are responsible for keeping your password confidential and for
              all activity under your account. Tell us at once if you suspect
              unauthorised use.
            </li>
            <li>
              We may suspend or close an account that we reasonably believe has
              been used fraudulently, unlawfully, or in breach of these terms.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            3. Products and Product Information
          </h2>
          <p className="mt-2">
            We sell construction chemicals and allied building materials. We take
            care to describe products accurately, and each listing shows its net
            quantity, price and available pack sizes. Product images are
            illustrative, and packaging or shade may vary slightly between
            production batches.
          </p>
          <p className="mt-2">
            Technical data sheets provided on this site state typical values
            obtained under controlled laboratory conditions. They are general
            guidance, not a specification or performance guarantee for your
            particular project. Coverage, setting time, working time and final
            strength vary with substrate, surface preparation, mix ratio,
            ambient temperature, humidity and workmanship, all of which are
            outside our control.
          </p>
          <p className="mt-2">
            You are responsible for satisfying yourself that a product is
            suitable for your intended application, and we strongly recommend
            carrying out a trial on a small representative area before full
            use. Where a project is critical or unusual, contact our technical
            team before purchase.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            4. Prices, Taxes and Invoices
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              All prices are shown in Indian Rupees (INR) and are inclusive of
              Goods and Services Tax at the applicable rate, unless a listing
              expressly states otherwise.
            </li>
            <li>
              An invoice showing the taxable value and the GST charged is made
              available for your order once it has been delivered.
            </li>
            <li>
              Delivery charges, where they apply, are shown separately before you
              confirm the order.
            </li>
            <li>
              Prices may change at any time, but a change will never affect an
              order we have already accepted.
            </li>
            <li>
              If a product is listed at a manifestly incorrect price because of a
              technical or typographical error, we may cancel the order and
              refund you in full rather than supply at that price. We will tell
              you before doing so.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            5. How a Contract Is Formed
          </h2>
          <p className="mt-2">
            Listing a product on this website is an invitation to offer, not an
            offer. When you place an order you are making an offer to buy. A
            binding contract comes into existence only when we confirm the order
            and its payment status, at which point we will send you an order
            confirmation.
          </p>
          <p className="mt-2">
            We may decline an order before that point — for example if the item
            is out of stock, if we cannot deliver to your location, if we suspect
            fraud, or if there has been a pricing error. If we decline an order
            you have already paid for, we will refund you in full.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            6. Payment
          </h2>
          <p className="mt-2">
            Payments are processed by our payment partner, Razorpay. Your card,
            UPI or banking credentials are entered directly with Razorpay and
            never pass through our servers. Where we offer a pay-later or
            pay-on-delivery option, the amount becomes due as stated at
            checkout. We reserve the right to withhold dispatch until payment is
            confirmed.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            7. Delivery
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              We deliver to the address you provide. Please check it carefully —
              we are not responsible for a failed delivery caused by an incorrect
              or incomplete address.
            </li>
            <li>
              Delivery timelines given at checkout or afterwards are good-faith
              estimates and not guaranteed dates.
            </li>
            <li>
              Risk in the goods passes to you on delivery. Please inspect the
              consignment on arrival and record any visible damage or shortage
              with the carrier at that time.
            </li>
            <li>
              Cement-based and polymer products are perishable in the sense that
              they have a stated shelf life. Store them as directed on the pack
              and use them within that period.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            8. Cancellation, Returns and Refunds
          </h2>
          <p className="mt-2">
            Cancellations, returns and refunds are governed by our{" "}
            <Link href="/refund-policy" className="text-[#214B8F] hover:underline">
              Refund &amp; Cancellation Policy
            </Link>
            , which forms part of these terms. In summary, you may cancel an
            order yourself before it is processed for dispatch, and defective,
            damaged or incorrectly supplied goods will be replaced or refunded.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            9. Warranty and Its Limits
          </h2>
          <p className="mt-2">
            We warrant that our products conform to the specification stated on
            their packaging and technical data sheet at the time they leave our
            works, and that they are free from manufacturing defects. This is in
            addition to, and does not affect, the rights available to you as a
            consumer under the Consumer Protection Act, 2019.
          </p>
          <p className="mt-2">
            Because application is outside our control, this warranty does not
            cover loss or damage arising from storage beyond the stated shelf
            life or outside the stated conditions, mixing with water or additives
            in proportions other than those specified, inadequate surface
            preparation or curing, application in unsuitable weather, use for a
            purpose the product was not designed for, or workmanship by others.
          </p>
          <p className="mt-2">
            Any claim relating to product quality must be raised promptly, with
            the batch number, invoice details and photographs, and — where
            practicable — before the material is fully consumed, so that we can
            investigate meaningfully.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            10. Limitation of Liability
          </h2>
          <p className="mt-2">
            Nothing in these terms excludes or limits our liability for death or
            personal injury caused by our negligence, for fraud, or for any
            liability that cannot lawfully be excluded — including your statutory
            rights as a consumer.
          </p>
          <p className="mt-2">
            Subject to that, our total liability arising out of or in connection
            with an order is limited to the amount you paid for the goods giving
            rise to the claim, and we are not liable for indirect or
            consequential loss, loss of profit, loss of contract, delay to a
            project, or the cost of removing or reinstating other materials.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            11. Bulk and Project Quotes
          </h2>
          <p className="mt-2">
            A quote issued in response to a bulk enquiry is valid for the period
            stated on it, and is subject to stock availability and to our written
            acceptance of your order. Quoted prices are specific to the
            quantities and delivery location described in the enquiry.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            12. Acceptable Use
          </h2>
          <p className="mt-2">You agree not to:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              use this website for any unlawful purpose, or in breach of the
              Information Technology Act, 2000 or rules made under it;
            </li>
            <li>
              attempt to gain unauthorised access to any part of the site, other
              accounts, or our systems;
            </li>
            <li>
              scrape, copy, republish or resell any content, product data or
              technical data sheet without our written permission;
            </li>
            <li>
              publish a review that is false, defamatory, obscene, infringing, or
              paid for on behalf of someone else;
            </li>
            <li>
              interfere with the proper working of the site, including by
              introducing malicious code or placing an unreasonable load on it.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            13. Intellectual Property
          </h2>
          <p className="mt-2">
            The &quot;Dolphin&quot; brand, our name and logo, product names,
            packaging, photographs, technical data sheets and the content of this
            website are our property or that of our licensors, and are protected
            by law. Nothing on this site grants you any licence to use them
            except to view the site and place an order.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            14. Privacy
          </h2>
          <p className="mt-2">
            Our{" "}
            <Link href="/privacy" className="text-[#214B8F] hover:underline">
              Privacy Policy
            </Link>{" "}
            explains what personal data we collect, why, and what rights you have
            over it. It forms part of these terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            15. Events Outside Our Control
          </h2>
          <p className="mt-2">
            We are not liable for any failure or delay in performing our
            obligations caused by an event beyond our reasonable control,
            including natural disaster, flood, fire, epidemic, war, civil unrest,
            strike, transport disruption, failure of utilities or
            telecommunications, or an act of government. If such an event
            continues for a prolonged period, either of us may cancel the
            affected order and we will refund any amount you have paid for it.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            16. Grievance Redressal
          </h2>
          <p className="mt-2">
            In accordance with the Information Technology Act, 2000 and the
            Consumer Protection (E-Commerce) Rules, 2020, complaints about any
            order, product or content on this website may be addressed to:
          </p>
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p>
              <span className="font-medium text-slate-700">Grievance Officer:</span>{" "}
              <span className="rounded bg-amber-100 px-1 font-medium text-amber-800">
                [Name to be inserted]
              </span>
            </p>
            <p className="mt-1">
              <span className="font-medium text-slate-700">{COMPANY.name}</span>
            </p>
            <p>
              {COMPANY.addressLine1}, {COMPANY.addressLine2}
            </p>
            <p className="mt-1">
              Email:{" "}
              <a href={COMPANY.emailHref} className="text-[#214B8F] hover:underline">
                {COMPANY.emailDisplay}
              </a>
            </p>
            <p>
              Phone:{" "}
              <a href={COMPANY.phoneHref} className="text-[#214B8F] hover:underline">
                {COMPANY.phoneDisplay}
              </a>
            </p>
          </div>
          <p className="mt-3">
            We will acknowledge your complaint within 48 hours and resolve it
            within one month of receipt.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            17. Governing Law and Jurisdiction
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India. Subject to your rights
            as a consumer to approach a consumer forum having jurisdiction where
            you reside or work, the courts at Pune, Maharashtra shall have
            exclusive jurisdiction over any dispute arising out of or relating to
            these terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-800">
            18. Changes to These Terms
          </h2>
          <p className="mt-2">
            We may amend these terms from time to time. The &quot;last
            updated&quot; date above shows when they last changed. The terms in
            force at the moment you place an order are the ones that apply to
            that order, so please review them each time you buy.
          </p>
        </section>
      </div>
    </main>
  );
}
