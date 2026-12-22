import "server-only";

import { isHoneypotTripped } from "@/utils/honeypot";
import { validateContact } from "../contact.validation";
import { checkContactRateLimit } from "./security";
import { saveContactRequest } from "../contact.repository";
import { notifyTeam, notifyCustomer } from "./notifications";
import type { ContactFormState } from "../action/contact.state";
import { describeError } from "@/utils/errors";
import { ContactFormValues } from "../contact.types";


/** Contact submission workflow: validate, limit, persist, then notify. */
export async function submitContact(formData: FormData): Promise<ContactFormState> {
  if (isHoneypotTripped(formData)) return { status: "success" };

  const { locale, ...values } = readContactForm(formData);
  const validation = validateContact({ ...values, locale });
  if (!validation.ok) return { status: "invalid", errors: validation.errors, values };

  let saved: { id: string; createdAt: Date } | null;
  try {
    const limit = await checkContactRateLimit(validation.request);
    if (!limit.allowed) return { status: "rateLimited", values };
    saved = await saveContactRequest(validation.request);
  } catch (error) {
    console.error(`[contact] Could not store the request. ${describeError(error)}`);
    return { status: "error", values };
  }

  /* `null`: an identical request was just stored and its team email already handled. */
  if (saved) {
    const request = { ...validation.request, ...saved };
    await Promise.all([notifyTeam(request), notifyCustomer(request)]);
  }
  return { status: "success" };
}

/** Read known contact fields as strings; ignore unknown fields and file values. */
export function readContactForm(formData: FormData): ContactFormValues & { locale: string } {
  const value = (key: string) => {
    const entry = formData.get(key);
    return typeof entry === "string" ? entry : "";
  };
  return {
    name: value("name"),
    email: value("email"),
    company: value("company"),
    message: value("message"),
    locale: value("locale"),
  };
}
