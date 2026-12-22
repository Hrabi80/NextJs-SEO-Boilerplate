import { routing } from "@/i18n/routing";

/* Reuse the routing configuration for validation */
export const locales = routing.locales;

export type Locale = (typeof locales)[number];

/** BCP 47 locales used for display formatting; independent of public routing. */
export const formattingLocales: Record<Locale, string> = {
  en: "en-US",
  fr: "fr-FR",
  ar: "ar-u-nu-latn",
};

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export const localeDirections: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  fr: "ltr",
  ar: "rtl",
};

export const defaultLocale: Locale = routing.defaultLocale;
