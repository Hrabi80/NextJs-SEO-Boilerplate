import type { Locale } from "@/lib/locales";

/** Fields a visitor fills in. The locale comes from the page, not from the visitor. */
export type ContactField = "name" | "email" | "company" | "message";
export type ContactFormValues = Record<ContactField, string>;

/** A validated, normalized request, ready to be stored. */
export type ContactRequest = {
  name: string;
  email: string;
  company?: string;
  message: string;
  /** Language of the page the request was sent from. */
  locale: Locale;
};


