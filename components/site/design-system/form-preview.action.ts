"use server";

import type { ContactFormState } from "@/features/contact/action/contact.state";
import { validateContact } from "@/features/contact/contact.validation";
import { readContactForm } from "@/features/contact/services/submission";

/**
 * Design-system preview only: runs the real contact validation and returns the same state shape
 * as `submitContactForm`, but never stores anything or sends email.
 */
export async function previewContactValidation(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const { locale, ...values } = readContactForm(formData);
  const validation = validateContact({ ...values, locale });
  return validation.ok ? { status: "success" } : { status: "invalid", errors: validation.errors, values };
}
