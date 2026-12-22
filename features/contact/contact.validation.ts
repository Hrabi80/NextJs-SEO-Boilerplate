import { defaultLocale, isLocale } from "@/lib/locales";
import { isEmailAddress } from "@/utils/email";
import type { ContactField, ContactRequest } from "./contact.types";

/** Error codes returned to the form and translated by the contact page. */
export type ContactFieldError = "required" | "tooShort" | "tooLong" | "invalid";
export type ContactFieldErrors = Partial<Record<ContactField, ContactFieldError>>;

/** Single source of the limits; the database constraints in lib/db/schema mirror them. */
export const contactLimits = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  company: { max: 120 },
  message: { min: 10, max: 5000 },
} as const;

/* Control characters are rejected in single-line fields (line breaks become spaces first). */
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;
/* Control characters a message may not keep: all but tab and line feed. */
const MESSAGE_CONTROL_CHARACTERS = /[\u0000-\u0008\u000b-\u001f\u007f]/g;
/* Bidirectional controls can disguise names in email subjects. */
const BIDI_CONTROLS = /[\u202a-\u202e\u2066-\u2069]/g;

/* Lengths count code points like PostgreSQL's char_length, so an emoji counts once. */
const characterCount = (value: string) => [...value].length;

function lengthError(value: string, limits: { min?: number; max: number }, required: boolean): ContactFieldError | undefined {
  if (!value) return required ? "required" : undefined;
  if (limits.min !== undefined && characterCount(value) < limits.min) return "tooShort";
  if (characterCount(value) > limits.max) return "tooLong";
  return undefined;
}

/** Validate and normalize untrusted input. Never throws. */
export function validateContact(
  input: Partial<Record<ContactField | "locale", unknown>>,
): { ok: true; request: ContactRequest } | { ok: false; errors: ContactFieldErrors } {
  const text = (value: unknown) => (typeof value === "string" ? value.normalize("NFC").trim() : "");
  const singleLine = (value: unknown) => text(value).replace(BIDI_CONTROLS, "").replace(/\s+/g, " ").trim();
  const name = singleLine(input.name);
  const email = text(input.email).toLowerCase();
  const company = singleLine(input.company);
  const message = text(input.message).replace(/\r\n?/g, "\n").replace(MESSAGE_CONTROL_CHARACTERS, "").trim();
  const locale = typeof input.locale === "string" && isLocale(input.locale) ? input.locale : defaultLocale;

  const errors: ContactFieldErrors = {
    name: lengthError(name, contactLimits.name, true) ?? (CONTROL_CHARACTERS.test(name) ? "invalid" : undefined),
    email: lengthError(email, contactLimits.email, true) ?? (isEmailAddress(email) && !CONTROL_CHARACTERS.test(email) ? undefined : "invalid"),
    company: lengthError(company, contactLimits.company, false) ?? (CONTROL_CHARACTERS.test(company) ? "invalid" : undefined),
    message: lengthError(message, contactLimits.message, true),
  };
  for (const field of Object.keys(errors) as ContactField[]) if (!errors[field]) delete errors[field];

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, request: { name, email, company: company || undefined, message, locale } };
}
