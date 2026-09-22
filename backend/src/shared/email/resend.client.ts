import { Resend } from "resend";

import { config } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

const resend = new Resend(config.email.resendApiKey);

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  /** Plain-text alternative. Sending one alongside the HTML is how ordinary
   *  person-to-person mail looks, and helps a message read as personal. */
  text?: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
}

/**
 * Strips CR/LF from anything that lands in a mail *header*.
 *
 * Several subjects are built from user input ("Contact form: {subject}",
 * quote requests). A newline in a header value is what makes header injection
 * work — it lets the submitted text start a new header such as Bcc, silently
 * copying staff mail to an attacker. Resend takes JSON and sets the headers
 * itself, so it is not exploitable through this transport today; this keeps it
 * that way if the transport is ever swapped for raw SMTP, and a newline in a
 * subject line is never legitimate anyway.
 */
const headerSafe = (value: string): string =>
  value.replace(/[\r\n]+/g, " ").trim();

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  replyTo,
  attachments,
}: SendEmailInput) => {
  const { error } = await resend.emails.send({
    from: config.email.from,
    to: headerSafe(to),
    subject: headerSafe(subject),
    html,
    ...(text ? { text } : {}),
    ...(replyTo ? { replyTo: headerSafe(replyTo) } : {}),
    ...(attachments ? { attachments } : {}),
  });

  if (error) {
    if (config.nodeEnv !== "production") {
      console.warn(
        "[dev] Email send failed (check RESEND_API_KEY/EMAIL_FROM):",
        error
      );
      return;
    }

    console.error("Failed to send email:", error);
    throw new AppError("Failed to send email", 502, "EMAIL_SEND_FAILED");
  }
};
