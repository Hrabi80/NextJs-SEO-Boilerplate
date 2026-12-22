"use server";

import type { ContactFormState } from "./contact.state";
import { submitContact } from "../services/submission";

/** Server Action boundary consumed by `useActionState`. */
export async function submitContactForm(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  return submitContact(formData);
}
