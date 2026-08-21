import { config } from "../../config/env.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { contactFormEmail } from "../../shared/email/templates.js";
import { createLead, findPossibleDuplicates } from "../leads/leads.service.js";

import { ContactFormInput } from "./contact.validation.js";

export const submitContactForm = async (data: ContactFormInput) => {
  await sendEmail({
    to: config.email.contact,
    subject: `Contact form: ${data.subject}`,
    html: contactFormEmail(data),
    replyTo: data.email,
  });

  // Turns an otherwise-easy-to-lose inbox email into a trackable, assignable
  // CRM record — reuses the real createLead() service (round-robin
  // assignment included) rather than a separate hand-rolled insert, so this
  // path doesn't quietly drift from how a manually-added lead behaves.
  // Best-effort — a failure here shouldn't make the contact form itself
  // appear broken to the customer; the email above is what matters most.
  try {
    const { duplicateLead, existingCustomer } = await findPossibleDuplicates(
      undefined,
      data.email
    );

    if (!duplicateLead && !existingCustomer) {
      await createLead(
        {
          name: data.name,
          phone: data.phone,
          email: data.email,
          notes: `${data.subject}\n\n${data.message}`,
          source: "CONTACT_FORM",
        },
        null
      );
    }
  } catch (err) {
    console.error("Failed to auto-create lead from contact form:", err);
  }
};
