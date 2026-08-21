import { Resend } from "resend";

import { config } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

const resend = new Resend(config.email.resendApiKey);

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export const sendEmail = async ({ to, subject, html, replyTo }: SendEmailInput) => {
  const { error } = await resend.emails.send({
    from: config.email.from,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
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
