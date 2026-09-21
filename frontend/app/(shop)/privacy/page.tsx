import Link from "next/link";

import { COMPANY } from "@/lib/company";

export const metadata = {
  title: "Privacy Policy | JBM Buildcare Products",
};

const LAST_UPDATED = "21 September 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-brand">Privacy Policy</h1>
      <p className="mt-1 text-sm text-ink-400">
        Last updated: {LAST_UPDATED}
      </p>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-ink-600">
        <p>
          This Privacy Policy explains how {COMPANY.name} (&quot;we&quot;,
          &quot;us&quot;, &quot;our&quot;) collects, uses, shares, and protects
          your personal data when you use this website and our Android mobile
          app (the &quot;App&quot;). It is published in accordance with the
          Digital Personal Data Protection Act, 2023 (&quot;DPDP Act&quot;), the
          Information Technology Act, 2000 and the Information Technology
          (Reasonable Security Practices and Procedures and Sensitive Personal
          Data or Information) Rules, 2011 (&quot;SPDI Rules&quot;), and the
          Consumer Protection (E-Commerce) Rules, 2020. Where you access our
          services from outside India, the section on international visitors
          below also applies.
        </p>
        <p>
          The App is our website shown inside an Android app. It does not
          collect anything the website does not, and everything in this policy
          applies equally to both. Where the App behaves differently, we say
          so.
        </p>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            1. Who We Are
          </h2>
          <p className="mt-2">
            {COMPANY.name} is the Data Fiduciary responsible for your personal
            data under the DPDP Act.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Registered address: {COMPANY.addressLine1}, {COMPANY.addressLine2}</li>
            <li>GSTIN: {COMPANY.gstin}</li>
            <li>
              Email:{" "}
              <a href={COMPANY.emailHref} className="text-brand hover:underline">
                {COMPANY.emailDisplay}
              </a>
            </li>
            <li>
              Phone:{" "}
              <a href={COMPANY.phoneHref} className="text-brand hover:underline">
                {COMPANY.phoneDisplay}
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            2. Personal Data We Collect
          </h2>
          <p className="mt-2 font-medium text-ink-700">
            Data you give us directly
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <span className="font-medium">Account details</span> — first and
              last name, email address, phone number, and a password. Passwords
              are stored only as a salted one-way hash and are never readable by
              us or stored in plain text. We also email you a one-time code to
              confirm your email address when you register.
            </li>
            <li>
              <span className="font-medium">Sign-in with Google</span> — if you
              choose to sign in with Google, on the website or in the App, Google
              shares your name, email address, profile photo and Google account
              identifier with us. We receive only what Google sends after you
              approve it, and we do not receive your Google password. An account
              created this way has no password until you choose to set one; you
              can do so with &quot;Forgot password&quot; on the sign-in page.
            </li>
            <li>
              <span className="font-medium">Profile photo</span> — only if you
              choose to upload one, or if it is supplied by Google when you sign
              in with a Google account.
            </li>
            <li>
              <span className="font-medium">Delivery addresses</span> —
              recipient name, phone number, and address details you save to your
              account or enter at checkout.
            </li>
            <li>
              <span className="font-medium">Order and cart contents</span> —
              items selected, quantities, order value, payment method, order
              status and history, and any delivery notes you add. If you are
              signed in, your cart is saved to your account.
            </li>
            <li>
              <span className="font-medium">Enquiries</span> — the name, email,
              phone number, subject and message you submit through our contact
              form or a bulk quote request.
            </li>
            <li>
              <span className="font-medium">Reviews</span> — any rating or review
              text you choose to publish against a product, shown publicly with
              your first name.
            </li>
          </ul>

          <p className="mt-3 font-medium text-ink-700">
            Data collected automatically
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Sign-in session records, including a session identifier and its
              expiry, used to keep you logged in securely.
            </li>
            <li>
              Technical data such as IP address, browser or device type and
              request logs, retained for security, fraud prevention and
              diagnosing faults.
            </li>
            <li>
              Notices we create for your account, such as an in-app notification
              when the status of your order changes, and records of the
              transactional emails we send you (for example order confirmations,
              cart reminders and review requests).
            </li>
            <li>
              Small amounts of data stored on your own device — see section 7.
            </li>
          </ul>

          <p className="mt-3 font-medium text-ink-700">
            Data we do not collect
          </p>
          <p className="mt-2">
            We do <span className="font-medium">not</span> collect or store your
            card number, UPI ID, net-banking credentials or any other payment
            instrument details. These are entered directly with our payment
            partner, Razorpay, and never pass through or rest on our servers. We
            also do not knowingly collect any special or sensitive category data
            such as health, biometric, caste, religious or political information,
            and you should not send such data to us.
          </p>

          <p className="mt-3 font-medium text-ink-700">If you use the App</p>
          <p className="mt-2">
            The App does not access your location, contacts, camera, microphone,
            photos or messages, and does not read other apps on your phone. It
            uses your internet connection to load the website, can save a
            downloaded file (such as an invoice) to your phone, and can vibrate.
            If you sign
            in with Google in the App, the Google account picker on your phone
            is used, and Google tells us which account you chose. Links to phone
            calls, WhatsApp, maps and email open in the relevant app on your
            phone, and from that point that app&apos;s own privacy policy
            applies.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            3. Why We Use Your Data, and Our Legal Basis
          </h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-ink-200 text-ink-700">
                  <th className="py-2 pr-4 font-medium">Purpose</th>
                  <th className="py-2 font-medium">Basis</th>
                </tr>
              </thead>
              <tbody className="align-top">
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Creating and managing your account; processing, delivering
                    and invoicing your orders
                  </td>
                  <td className="py-2">
                    Performance of our contract with you; your consent given at
                    sign-up
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Signing you in with Google, on the website or in the App
                  </td>
                  <td className="py-2">
                    Your consent, given each time you choose to sign in that way
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Sending order confirmations, delivery updates, in-app order
                    notifications, payment receipts, verification codes and
                    password resets
                  </td>
                  <td className="py-2">
                    Performance of our contract; our legitimate interest in
                    account security
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Alerting our staff when an order has been paid, so it can be
                    prepared and dispatched
                  </td>
                  <td className="py-2">Performance of our contract with you</td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Responding to contact-form enquiries, bulk quote requests and
                    support requests
                  </td>
                  <td className="py-2">
                    Steps taken at your request prior to entering a contract
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Reminders about items left in your cart, and requests to
                    review an order after delivery
                  </td>
                  <td className="py-2">
                    Your consent, which you may withdraw at any time (see
                    section 4)
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Detecting, preventing and investigating fraud, abuse and
                    security incidents
                  </td>
                  <td className="py-2">
                    Our legitimate interest in protecting the service and its
                    users
                  </td>
                </tr>
                <tr className="border-b border-ink-100">
                  <td className="py-2 pr-4">
                    Retaining tax invoices and transaction records
                  </td>
                  <td className="py-2">
                    Compliance with a legal obligation (GST and company records)
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">
                    Improving our products, catalogue, website and App
                  </td>
                  <td className="py-2">
                    Our legitimate interest, using aggregated or minimal data
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            Cart reminders and review requests are sent by our team, one at a
            time, not by an automated marketing system. We send at most one
            reminder for a given cart in any 24 hours, and one review request
            for a given order. We do not use your personal data to make any
            decision about you that is based solely on automated processing and
            produces a legal or similarly significant effect.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            4. Consent, and How to Withdraw It
          </h2>
          <p className="mt-2">
            Where we rely on your consent, you gave it by creating an account
            and accepting these terms, and we record the date and time you did
            so. You may withdraw your consent at any time by writing to our
            Grievance Officer at the address in section 12, or by replying to
            any reminder or review-request email and asking us to stop. We will
            then stop sending you those emails.
          </p>
          <p className="mt-2">
            Withdrawing consent does not affect anything we lawfully did with
            your data beforehand. Please note that some data is necessary to run
            your account and fulfil orders you have already placed — if you
            withdraw consent for that data, we may no longer be able to provide
            the service, and we may still need to retain records we are legally
            required to keep.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            5. Who We Share Your Data With
          </h2>
          <p className="mt-2">
            We share the minimum data necessary with service providers who
            process it on our instructions and are bound to keep it
            confidential. We do{" "}
            <span className="font-medium">not</span> sell your personal data, and
            we do not share it with third parties for their own advertising.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <span className="font-medium">Razorpay</span> — to process
              payments and refunds. Razorpay receives your name, contact details
              and order amount, and collects payment instrument details directly
              from you under its own privacy policy.
            </li>
            <li>
              <span className="font-medium">Google</span> — if you choose to
              sign in with a Google account, Google shares your name, email
              address and profile photo with us, and learns that you signed in
              to our service. Google also provides the map on our Contact page
              (see section 7).
            </li>
            <li>
              <span className="font-medium">Resend</span> — to deliver
              transactional email. Receives your email address and the message
              content.
            </li>
            <li>
              <span className="font-medium">Cloudinary</span> — to host images,
              videos and documents, including any profile photo you upload and
              our product images, product videos and technical data sheets.
            </li>
            <li>
              <span className="font-medium">Hosting and infrastructure
              providers</span> — Vercel serves the website, Render runs our
              server, and Supabase hosts our database. All of the data in this
              policy is stored with, and passes through, these providers.
            </li>
            <li>
              <span className="font-medium">Delivery and logistics partners</span>{" "}
              — the recipient name, address and phone number needed to deliver
              your order.
            </li>
            <li>
              <span className="font-medium">Professional advisers and
              authorities</span> — where we are required to disclose data by law,
              a court order, or a lawful request from a government agency, or to
              establish or defend legal claims.
            </li>
          </ul>
          <p className="mt-2">
            If you tap the WhatsApp button on our site, WhatsApp opens with a
            prefilled message to our business number. Nothing is sent until you
            send it, and from then on WhatsApp&apos;s own privacy policy applies
            to the conversation. We will see the number you write from.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            6. Transfers Outside India
          </h2>
          <p className="mt-2">
            Some of the service providers listed above operate infrastructure
            outside India, so your data may be processed outside the country. We
            transfer data only to providers that offer contractual protections
            and security standards comparable to those required here, and only
            to countries not restricted for transfer by the Central Government
            under the DPDP Act.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            7. Cookies and Similar Storage
          </h2>
          <p className="mt-2">
            <span className="font-medium">Cookies.</span> We use a small number
            of strictly necessary cookies. These hold your sign-in tokens, are
            marked HttpOnly so they cannot be read by scripts in your browser,
            and exist only to keep you securely signed in and to protect
            against request forgery.
          </p>
          <p className="mt-2">
            <span className="font-medium">Storage on your device.</span> We also
            keep three things in your browser&apos;s (or the App&apos;s) local
            storage: your chosen language, your chosen light or dark theme, and,
            if you browse without signing in, the items in your basket, so that
            it survives a page refresh. This never leaves your device until you
            sign in and check out. It stays until you clear your browser data,
            clear the App&apos;s storage or uninstall the App.
          </p>
          <p className="mt-2">
            <span className="font-medium">Content from Google.</span> The
            sign-in and registration pages load Google&apos;s sign-in button on
            the website, and our Contact page shows a Google Map. Loading either
            causes your browser to contact Google, which can see your IP address
            and that you visited that page, and may set its own cookies under
            Google&apos;s privacy policy. We do not control this. In the App,
            Google sign-in uses your phone&apos;s Google account picker instead
            of Google&apos;s web button.
          </p>
          <p className="mt-2">
            We do not use advertising cookies, third-party analytics, tracking
            pixels or cross-site profiling. Because our cookies are strictly
            necessary for the service to work, blocking them in your browser
            will prevent you from signing in or placing an order.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            8. How We Protect Your Data
          </h2>
          <p className="mt-2">
            We maintain reasonable security practices and procedures as required
            by section 43A of the IT Act and the SPDI Rules, including
            encryption of traffic in transit over HTTPS, one-way hashing of
            passwords, HttpOnly session cookies with expiry, role and
            permission-based access so staff can only reach the records their
            role requires, and audit logging of staff actions on customer
            records.
          </p>
          <p className="mt-2">
            No method of transmission or storage is completely secure. You are
            responsible for keeping your password confidential and for any
            activity under your account, and should tell us immediately if you
            believe it has been compromised. Install the App only from a source
            we publish, and keep your phone&apos;s screen lock on.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            9. How Long We Keep It
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Account data — for as long as your account is active, and for a
              reasonable period afterwards to resolve disputes and enforce our
              agreements.
            </li>
            <li>
              Order records and tax invoices — for the period required by Indian
              tax and company law, which is generally eight years, even if you
              close your account.
            </li>
            <li>
              Contact-form messages and quote requests — for as long as needed
              to deal with the enquiry and keep a record of it.
            </li>
            <li>
              Session and security logs — for a short period appropriate to
              security monitoring.
            </li>
          </ul>
          <p className="mt-2">
            When data is no longer required for any of these purposes, we delete
            it or anonymise it so it can no longer be linked to you.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            10. Your Rights
          </h2>
          <p className="mt-2">
            As a Data Principal under the DPDP Act, you have the right to:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              obtain a summary of the personal data we hold about you and how we
              process it, and the identities of those we have shared it with;
            </li>
            <li>
              have inaccurate or incomplete data corrected, updated or completed
              — much of which you can do yourself from your profile and address
              pages;
            </li>
            <li>
              have your personal data erased where it is no longer needed for the
              purpose it was collected for, and where we are not required by law
              to keep it — to ask for your account to be closed and its data
              erased, contact our Grievance Officer below;
            </li>
            <li>
              nominate another individual to exercise these rights on your behalf
              in the event of your death or incapacity;
            </li>
            <li>
              have your grievance addressed by us, and to escalate it to the Data
              Protection Board of India if you are not satisfied with our
              response.
            </li>
          </ul>
          <p className="mt-2">
            You also have a duty under the DPDP Act not to raise frivolous or
            false complaints and to give authentic information when exercising a
            correction right.
          </p>

          <p className="mt-3 font-medium text-ink-700">
            Visitors from outside India
          </p>
          <p className="mt-2">
            If you are in the European Economic Area or the United Kingdom, you
            may also have the right to restrict or object to processing, to
            receive your data in a portable machine-readable format, and to
            lodge a complaint with your local supervisory authority. We honour
            these requests as a matter of policy. To exercise any right, contact
            our Grievance Officer below. We will verify your identity before
            acting, and will respond within the timelines in section 12.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            11. Children
          </h2>
          <p className="mt-2">
            This website and the App are intended for people aged 18 and over,
            and we do not knowingly collect the personal data of children. Under
            the DPDP Act, processing a child&apos;s data requires verifiable
            parental consent, and tracking or targeted advertising directed at
            children is prohibited — we do neither. If you believe a child has
            given us personal data, contact our Grievance Officer and we will
            delete it.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            12. Grievance Officer and Contact
          </h2>
          <p className="mt-2">
            In accordance with the IT Act and the SPDI Rules, the Consumer
            Protection (E-Commerce) Rules, 2020, and the DPDP Act, the following
            officer may be contacted about this policy, your personal data, or
            any grievance about our service:
          </p>
          <div className="mt-3 rounded-xl border border-ink-200 bg-ink-50 p-4">
            <p>
              <span className="font-medium text-ink-700">Grievance Officer:</span>{" "}
              <span className="font-medium text-ink-700">
                {COMPANY.grievanceOfficer}
              </span>
            </p>
            <p className="mt-1">
              <span className="font-medium text-ink-700">{COMPANY.name}</span>
            </p>
            <p>
              {COMPANY.addressLine1}, {COMPANY.addressLine2}
            </p>
            <p className="mt-1">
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
            We will acknowledge your complaint within 48 hours of receiving it,
            and resolve it within one month, as required by the Consumer
            Protection (E-Commerce) Rules, 2020. If you are not satisfied with
            how we have handled a complaint about your personal data, you may
            escalate it to the Data Protection Board of India.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-ink-800">
            13. Changes to This Policy
          </h2>
          <p className="mt-2">
            We may update this policy from time to time. The &quot;last
            updated&quot; date at the top will always show when it last changed,
            and where a change materially affects how we use your data, we will
            notify you by email or through a notice on the website. Continuing to
            use the website or the App after a change takes effect means you
            accept the updated policy.
          </p>
          <p className="mt-2">
            This policy should be read together with our{" "}
            <Link href="/terms" className="text-brand hover:underline">
              Terms &amp; Conditions
            </Link>{" "}
            and our{" "}
            <Link href="/refund-policy" className="text-brand hover:underline">
              Refund &amp; Cancellation Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
