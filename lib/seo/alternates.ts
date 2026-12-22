import { defaultLocale, locales, type Locale } from "@/lib/locales";

/**
 * Build the canonical URL and language alternates for one localized page.
 * The callback resolves the same logical page for each available locale, using
 * either relative paths for metadata or absolute URLs for the sitemap.
 * The result makes each locale point to itself and its sibling translations,
 * with the default English page also available as `x-default`.
 * @output:
 *   { canonical: "https://example.com/fr/realisations",
 *   languages: { fr: "https://example.com/fr/realisations",ar: "https://example.com/ar/أعمالنا", en: "https://example.com/portfolio", "x-default": "https://example.com/portfolio" } }
 */
export function buildLocalizedAlternates(
  locale: Locale,
  getLocalizedPath: (locale: Locale) => string,
  /** Languages this page exists in, e.g. the translations of an article. Defaults to all locales. */
  availableLocales: readonly Locale[] = locales,
) {
  const languages: Partial<Record<Locale, string>> = Object.fromEntries(
    locales
      .filter((language) => availableLocales.includes(language))
      .map((language) => [language, getLocalizedPath(language)]),
  );
  const defaultUrl = languages[defaultLocale];

  return {
    canonical: languages[locale] ?? getLocalizedPath(locale),
    /* `x-default` only points at the default-language page when that page exists. */
    languages: defaultUrl ? { ...languages, "x-default": defaultUrl } : languages,
  };
}
