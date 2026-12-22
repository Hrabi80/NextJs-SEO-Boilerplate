import type { ContactFormValues } from "../contact.types";
import type { ContactFieldErrors } from "../contact.validation";

/** State returned by contact actions and consumed by `useActionState`. */
export type ContactFormState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "invalid"; errors: ContactFieldErrors; values: ContactFormValues }
  /** Too many recent submissions. Nothing was stored. */
  | { status: "rateLimited"; values: ContactFormValues }
  | { status: "error"; values: ContactFormValues };

export const initialContactFormState: ContactFormState = { status: "idle" };
