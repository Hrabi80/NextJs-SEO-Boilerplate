import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getEmailConfig } from "@/config/env";

/*
 * The only module that talks to the email provider (Resend, through its REST API: one HTTPS
 * request, so no SDK). Features call `sendEmail()`; switching provider only changes this file.
 */

export type EmailMessage = {
  to: readonly string[];
  subject: string;
  /** Plain text fallback for clients that do not render HTML. */
  text: string;
  html: string;
  /** Where replies go, e.g. the visitor who wrote. */
  replyTo?: string;
  /** Embed the site logo as an inline attachment. */
  inlineLogo?: boolean;
};

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("Email is not configured (RESEND_API_KEY and CONTACT_EMAIL_FROM).");
    this.name = "EmailNotConfiguredError";
  }
}

/** Send one email. Rejects when email is not configured, on network errors and on non-2xx responses. */
export async function sendEmail(message: EmailMessage): Promise<void> {
  const config = getEmailConfig();
  if (!config) throw new EmailNotConfiguredError();

  const logo = message.inlineLogo
    ? await readFile(join(process.cwd(), "public/brand/mainLogo.png"))
    : undefined;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from,
      to: [...message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      ...(logo ? { attachments: [{ filename: "logo.png", content: logo.toString("base64"), content_id: "site-logo", content_type: "image/png" }] } : {}),
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    /* Resend error bodies describe the problem (e.g. unverified domain) and contain no secrets. */
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 300)}`);
  }
}
