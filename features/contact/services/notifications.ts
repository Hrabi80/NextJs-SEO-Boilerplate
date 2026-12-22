import "server-only";

import { sendEmail } from "@/lib/email";
import type { ContactRequest } from "../contact.types";
import { getContactRecipients } from "@/config/env";
import { describeError } from "@/utils/errors";
import { recordNotification } from "../contact.repository";
import { renderContactConfirmationEmail, confirmationCopy } from "@/templates/emails/contact-confirmation";
import { siteConfig } from "@/config/site";
import { renderContactNotificationEmail } from "@/templates/emails/contact-notification";


/** Email the team, then record the outcome on the request. Never throws. */
export async function notifyTeam(request: ContactRequest & { id: string; createdAt: Date }) {
  let outcome: { sent: true } | { sent: false; reason: string };
  try {
    await sendEmail(buildContactNotification(request, getContactRecipients()));
    outcome = { sent: true };
  } catch (error) {
    outcome = { sent: false, reason: describeError(error) };
    console.error(`[contact] Stored request ${request.id}, but the team notification failed. ${outcome.reason}`);
  }
  try {
    await recordNotification(request.id, outcome);
  } catch (error) {
    /* The request stays `pending`, which notification recovery also covers. */
    console.error(`[contact] Could not record the notification outcome for ${request.id}. ${describeError(error)}`);
  }
}


export function buildContactNotification(
  request: ContactRequest & { id: string; createdAt: Date },
  recipients: readonly string[],
) {
  const lines = [
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    ...(request.company ? [`Company: ${request.company}`] : []),
    `Language: ${request.locale}`,
    `Received: ${request.createdAt.toISOString()}`,
    `Reference: ${request.id}`,
    "",
    request.message,
  ];
  return {
    to: recipients,
    subject: `New contact request from ${request.name}`,
    text: lines.join("\n"),
    html: renderContactNotificationEmail(request),
    replyTo: request.email,
    inlineLogo: true,
  };
}


/** Send the visitor a confirmation without affecting the stored request or team notification. */
export async function notifyCustomer(request: ContactRequest & { id: string; createdAt: Date }) {
  try {
    await sendEmail(buildContactConfirmation(request));
  } catch (error) {
    console.error(`[contact] Stored request ${request.id}, but the customer confirmation failed. ${describeError(error)}`);
  }
}

export function buildContactConfirmation(request: ContactRequest & { id: string; createdAt: Date }) {
  const copy = confirmationCopy[request.locale];
  return {
    to: [request.email],
    subject: copy.subject,
    text: `${copy.greeting(request.name)}\n\n${copy.received}\n\n${copy.next}\n\n${copy.reference}: ${request.id}\n\n${copy.signoff}\n${siteConfig.name}`,
    html: renderContactConfirmationEmail(request),
    replyTo: siteConfig.contact.email,
    inlineLogo: true,
  };
}
