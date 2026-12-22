# Multilingual date and number formatting

The dependency-free helpers in `utils/formatting/` provide reusable, server-safe localized display formatting with native `Intl` APIs. Use them instead of repeating date and number formatting logic in components.

## Locale mapping

`lib/locales.ts` exports `formattingLocales`, keyed by the existing `Locale` type. It is separate from URL routing behavior while reusing the same supported locale keys. Change this mapping to customize regional formatting for a future project. Arabic currently uses `ar-u-nu-latn` so digits remain Western (`0–9`); use a locale such as `ar-SA-u-nu-arab` if a future project explicitly needs Arabic-Indic digits.

## Utilities

```ts
import {
  formatDate,
  formatShortDate,
  formatNumber,
  formatCurrency,
  formatPercentage,
  formatCompactNumber,
} from "@/utils/formatting";
```

```ts
formatDate(value: Date | string, locale: Locale, options?: DateFormattingOptions): string
formatShortDate(value: Date | string, locale: Locale, options?: DateFormattingOptions): string
formatNumber(value: number, locale: Locale, options?: NumberFormattingOptions): string
formatCurrency(value: number, locale: Locale, currency: string, options?: CurrencyFormattingOptions): string
formatPercentage(value: number, locale: Locale, options?: PercentageFormattingOptions): string
formatCompactNumber(value: number, locale: Locale, options?: CompactNumberFormattingOptions): string
```

`DateFormattingOptions`, `NumberFormattingOptions`, `CurrencyFormattingOptions`, `PercentageFormattingOptions`, and `CompactNumberFormattingOptions` are also exported from the barrel. Examples:

```ts
formatDate("2026-11-30", "fr"); // 30 novembre 2026
formatShortDate("2026-11-30", "en");
formatNumber(12_500.25, "ar");
formatCurrency(1500, "fr", "EUR");
formatCurrency(1500, "ar", "TND");
formatPercentage(0.25, "en"); // 25%
formatCompactNumber(1_200_000, "en"); // 1.2M
```

`formatDate` produces a localized long date; `formatShortDate` uses the native short date style. `formatNumber` follows localized decimal and grouping conventions. `formatCurrency` needs an explicit ISO 4217 code (for example, `"EUR"` or `"TND"`); there is no default currency. `formatPercentage` uses native percent semantics, so pass a ratio (`0.25` means `25%`). `formatCompactNumber` uses locale-aware compact notation such as `1K` or `1M`.

Number utilities accept native `Intl.NumberFormatOptions` values for precision and display preferences, except options that would override the utility's purpose. The selected locale and Western numbering system are kept fixed. Currency code validation follows native `Intl` behavior.

## Date inputs, timezone, and calendar

Date helpers accept a valid `Date`, an ISO calendar date (`YYYY-MM-DD`), or a timezone-qualified ISO timestamp (for example, `2026-11-30T15:30:00Z`). Other strings are rejected to avoid ambiguous parsing. Date-only strings are interpreted at midnight UTC. Formatting defaults to the UTC timezone and Gregorian calendar; pass native options such as `{ timeZone: "Africa/Tunis" }` when a display timezone is required. Helpers do not detect a user's timezone automatically.

Invalid dates, non-finite numbers, and invalid currency codes throw `RangeError`, consistent with native formatting behavior. Callers should validate external data before formatting it.

## SEO and semantic dates

Use localized text for visitors and keep machine-readable values in ISO format:

```tsx
<time dateTime="2026-11-30">{formatDate("2026-11-30", locale)}</time>
```

Metadata, JSON-LD, sitemaps, and structured data should retain ISO 8601 values; do not put localized display strings in machine-readable fields.
