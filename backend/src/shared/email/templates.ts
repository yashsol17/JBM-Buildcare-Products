import { escapeHtml } from "../../utils/escapeHtml.js";

const wrapper = (
  bodyHtml: string,
  footer = "If you didn't request this, you can safely ignore this email."
) => `
<div style="background:#f1f5f9;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;">
    <h1 style="color:#214B8F;font-size:22px;margin:0 0 8px;">JBM Buildcare Products</h1>
    ${bodyHtml}
    <p style="color:#94a3b8;font-size:12px;margin-top:32px;">
      ${footer}
    </p>
  </div>
</div>
`;

export const verificationCodeEmail = (code: string) =>
  wrapper(`
    <p style="color:#334155;font-size:15px;">Your verification code is:</p>
    <div style="font-size:32px;font-weight:700;letter-spacing:8px;color:#214B8F;background:#eff4fb;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
      ${escapeHtml(code)}
    </div>
    <p style="color:#334155;font-size:14px;">This code expires in 10 minutes.</p>
  `);

/**
 * `isFirstPassword` is for an account that was created with Google and has
 * never had a password: there is nothing to "reset", so the email says "set"
 * and explains what it unlocks.
 */
export const passwordResetEmail = (resetLink: string, isFirstPassword = false) =>
  wrapper(
    isFirstPassword
      ? `
    <p style="color:#334155;font-size:15px;">Set a password for your JBM Buildcare Products account.</p>
    <p style="color:#334155;font-size:14px;">
      Your account was created with Google, so it doesn't have a password yet.
      Once you set one, you can sign in with your email and password as well as with Google.
    </p>
    <a href="${resetLink}" style="display:inline-block;margin:16px 0;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      Set Password
    </a>
    <p style="color:#334155;font-size:14px;">This link expires in 60 minutes.</p>
    <p style="color:#94a3b8;font-size:12px;word-break:break-all;">${resetLink}</p>
  `
      : `
    <p style="color:#334155;font-size:15px;">We received a request to reset your password.</p>
    <a href="${resetLink}" style="display:inline-block;margin:16px 0;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      Reset Password
    </a>
    <p style="color:#334155;font-size:14px;">This link expires in 60 minutes.</p>
    <p style="color:#94a3b8;font-size:12px;word-break:break-all;">${resetLink}</p>
  `
  );

// Every field below this point comes from a public, unauthenticated form
// (contact form, bulk quote request) — escaped before going into HTML that's
// emailed to staff, so submitted markup renders as inert text instead of
// live HTML in the recipient's inbox.

export const contactFormEmail = (data: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) =>
  wrapper(
    `
    <p style="color:#334155;font-size:15px;">New contact form submission:</p>
    <table style="width:100%;font-size:14px;color:#334155;margin:12px 0;">
      <tr><td style="padding:4px 0;font-weight:600;width:80px;">Name</td><td>${escapeHtml(data.name)}</td></tr>
      <tr><td style="padding:4px 0;font-weight:600;">Email</td><td>${escapeHtml(data.email)}</td></tr>
      ${data.phone ? `<tr><td style="padding:4px 0;font-weight:600;">Phone</td><td>${escapeHtml(data.phone)}</td></tr>` : ""}
      <tr><td style="padding:4px 0;font-weight:600;">Subject</td><td>${escapeHtml(data.subject)}</td></tr>
    </table>
    <p style="color:#334155;font-size:14px;white-space:pre-wrap;background:#f8fafc;border-radius:10px;padding:14px;">${escapeHtml(data.message)}</p>
  `,
    "Reply directly to this email to respond to the customer."
  );

export const quoteRequestEmail = (data: {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  companyName?: string | null;
  notes?: string | null;
  items: { productName: string; variantLabel: string; sku: string; quantity: number }[];
}) =>
  wrapper(
    `
    <p style="color:#334155;font-size:15px;">New bulk order / quote request:</p>
    <table style="width:100%;font-size:14px;color:#334155;margin:12px 0;">
      <tr><td style="padding:4px 0;font-weight:600;width:100px;">Name</td><td>${escapeHtml(data.contactName)}</td></tr>
      <tr><td style="padding:4px 0;font-weight:600;">Phone</td><td>${escapeHtml(data.contactPhone)}</td></tr>
      <tr><td style="padding:4px 0;font-weight:600;">Email</td><td>${escapeHtml(data.contactEmail)}</td></tr>
      ${data.companyName ? `<tr><td style="padding:4px 0;font-weight:600;">Company</td><td>${escapeHtml(data.companyName)}</td></tr>` : ""}
    </table>
    <table style="width:100%;font-size:14px;color:#334155;border-collapse:collapse;margin:12px 0;">
      <tr style="border-bottom:1px solid #e2e8f0;">
        <th style="text-align:left;padding:6px 0;">Product</th>
        <th style="text-align:right;padding:6px 0;">Qty</th>
      </tr>
      ${data.items
        .map(
          (item) => `
        <tr style="border-bottom:1px solid #f1f5f9;">
          <td style="padding:6px 0;">${escapeHtml(item.productName)} (${escapeHtml(item.variantLabel)}, ${escapeHtml(item.sku)})</td>
          <td style="text-align:right;padding:6px 0;">${item.quantity}</td>
        </tr>`
        )
        .join("")}
    </table>
    ${data.notes ? `<p style="color:#334155;font-size:14px;white-space:pre-wrap;background:#f8fafc;border-radius:10px;padding:14px;">${escapeHtml(data.notes)}</p>` : ""}
  `,
    "Reply directly to this email to respond to the customer."
  );

export const refundConfirmedEmail = (orderNumber: string, amount: string) =>
  wrapper(`
    <p style="color:#334155;font-size:15px;">Your refund for order <strong>${escapeHtml(orderNumber)}</strong> has been processed.</p>
    <div style="font-size:24px;font-weight:700;color:#214B8F;background:#eff4fb;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
      ₹${amount}
    </div>
    <p style="color:#334155;font-size:14px;">
      It may take a few business days to reflect in your original payment method, depending on your bank or UPI provider.
    </p>
  `);

// A plain text link, not a colored button, and information-first wording —
// Gmail's Promotions filter leans heavily on "marketing" visual cues (a
// prominent CTA button, sales-nudge phrasing like "still waiting for you!").
// This one is written to read like an order or shipping notice instead, to
// land in Primary rather than Promotions.
export const cartReminderEmail = (data: {
  firstName: string;
  items: { productName: string; variantLabel: string; quantity: number }[];
  cartUrl: string;
}): { html: string; text: string } => {
  // A second, plainer pass at staying out of Gmail's Promotions tab. Branded
  // banner, coloured card, item table and button all read as a marketing
  // template, so none of them are here: this is a short note that looks like
  // it was typed, with one link, an invitation to reply, and a signature —
  // plus a plain-text version, as ordinary mail has.
  const lines = data.items.map(
    (i) => `${i.productName} (${i.variantLabel}) x ${i.quantity}`
  );

  const text = [
    `Hi ${data.firstName},`,
    "",
    "These items are saved in your cart at JBM Buildcare Products:",
    "",
    ...lines.map((l) => `  - ${l}`),
    "",
    `You can pick up where you left off here: ${data.cartUrl}`,
    "",
    "If you have a question about any product, or need a quote for a bulk order, just reply to this email and we'll help.",
    "",
    "Thanks,",
    "JBM Buildcare Products",
    "+91 85303 86363",
    "",
    "(If you've already placed this order, please ignore this message.)",
  ].join("\n");

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#1f2937;">
<p>Hi ${escapeHtml(data.firstName)},</p>
<p>These items are saved in your cart at JBM Buildcare Products:</p>
<ul>
${data.items
  .map(
    (i) =>
      `<li>${escapeHtml(i.productName)} (${escapeHtml(i.variantLabel)}) x ${i.quantity}</li>`
  )
  .join("\n")}
</ul>
<p>You can pick up where you left off here: <a href="${data.cartUrl}">${data.cartUrl}</a></p>
<p>If you have a question about any product, or need a quote for a bulk order, just reply to this email and we'll help.</p>
<p>Thanks,<br>JBM Buildcare Products<br>+91 85303 86363</p>
<p style="color:#6b7280;font-size:12px;">(If you've already placed this order, please ignore this message.)</p>
</div>`;

  return { html, text };
};

export const reviewRequestEmail = (data: {
  firstName: string;
  orderNumber: string;
  reviewUrl: string;
}) =>
  wrapper(`
    <p style="color:#334155;font-size:15px;">Hi ${escapeHtml(data.firstName)},</p>
    <p style="color:#334155;font-size:15px;">
      Your order <strong>${escapeHtml(data.orderNumber)}</strong> was delivered a little while ago. We'd love to know how it went.
    </p>
    <a href="${data.reviewUrl}" style="display:inline-block;margin:16px 0;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      Share Your Feedback
    </a>
    <p style="color:#334155;font-size:14px;">It only takes a minute, and it helps us a lot.</p>
  `);

export const newOrderEmail = (data: {
  customerName: string;
  orderNumber: string;
  amount: string;
  ordersUrl: string;
}) =>
  wrapper(
    `
    <p style="color:#334155;font-size:15px;">New order for ${escapeHtml(data.customerName)}.</p>
    <table style="width:100%;font-size:14px;color:#334155;margin:12px 0;">
      <tr><td style="padding:4px 0;font-weight:600;width:100px;">Order</td><td>${escapeHtml(data.orderNumber)}</td></tr>
      <tr><td style="padding:4px 0;font-weight:600;">Amount</td><td>₹${data.amount}</td></tr>
    </table>
    <a href="${data.ordersUrl}" style="display:inline-block;margin:8px 0 0;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      View Order
    </a>
  `,
    "This order is ready to fulfil."
  );

export const staffInviteEmail = (
  firstName: string,
  role: "ADMIN" | "MANAGER",
  setupLink: string
) =>
  wrapper(
    `
    <p style="color:#334155;font-size:15px;">Hi ${escapeHtml(firstName)},</p>
    <p style="color:#334155;font-size:15px;">
      You've been added as a <strong>${role === "ADMIN" ? "Admin" : "Manager"}</strong>
      on JBM Buildcare Products. Set your password to get started:
    </p>
    <a href="${setupLink}" style="display:inline-block;margin:16px 0;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      Set Up Your Account
    </a>
    <p style="color:#334155;font-size:14px;">This link expires in 7 days.</p>
    <p style="color:#94a3b8;font-size:12px;word-break:break-all;">${setupLink}</p>
  `,
    "If you weren't expecting this, please contact your administrator."
  );

export const quotationEmail = (data: {
  customerName: string;
  quotationNumber: string;
  total: string;
  validUntil: Date | null;
  viewUrl: string;
}) =>
  wrapper(`
    <p style="color:#334155;font-size:15px;">Hi ${escapeHtml(data.customerName)},</p>
    <p style="color:#334155;font-size:15px;">
      Please find attached your quotation <strong>${escapeHtml(data.quotationNumber)}</strong> from JBM Buildcare Products.
    </p>
    <div style="font-size:24px;font-weight:700;color:#214B8F;background:#eff4fb;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
      ₹${data.total}
    </div>
    <a href="${data.viewUrl}" style="display:inline-block;margin:0 0 16px;background:#214B8F;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;">
      View Quotation
    </a>
    ${
      data.validUntil
        ? `<p style="color:#334155;font-size:14px;">This quotation is valid until ${data.validUntil.toLocaleDateString("en-IN")}.</p>`
        : ""
    }
    <p style="color:#334155;font-size:14px;">
      Reply to this email, or call us on +91 85303 86363, if you have any questions or would like to proceed.
    </p>
  `);
