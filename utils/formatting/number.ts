import { formattingLocales, type Locale } from "@/lib/locales";

/** Native number options excluding locale and numbering-system overrides. */
export type NumberFormattingOptions = Omit<Intl.NumberFormatOptions, "localeMatcher" | "numberingSystem">;
/** Number options for currency formatting; style, currency, and numbering system are fixed by the utility. */
export type CurrencyFormattingOptions = Omit<NumberFormattingOptions, "style" | "currency">;
/** Number options for percentage formatting; style, currency, and numbering system are fixed by the utility. */
export type PercentageFormattingOptions = Omit<NumberFormattingOptions, "style" | "currency">;
/** Number options for compact formatting; notation, style, currency, and numbering system are fixed. */
export type CompactNumberFormattingOptions = Omit<NumberFormattingOptions, "style" | "currency" | "notation">;

function assertFinite(value: number): void {
  if (!Number.isFinite(value)) throw new RangeError("Cannot format a non-finite number.");
}

/** Format a finite number using locale-specific grouping and decimal conventions. */
export function formatNumber(
  value: number,
  locale: Locale,
  options: NumberFormattingOptions = {},
): string {
  assertFinite(value);
  return new Intl.NumberFormat(formattingLocales[locale], {
    ...options,
    numberingSystem: "latn",
  }).format(value);
}

/** Format a finite amount with an explicit ISO 4217 currency code. */
export function formatCurrency(
  value: number,
  locale: Locale,
  currency: string,
  options: CurrencyFormattingOptions = {},
): string {
  assertFinite(value);
  return new Intl.NumberFormat(formattingLocales[locale], {
    ...options,
    style: "currency",
    currency,
    numberingSystem: "latn",
  }).format(value);
}

/** Format a finite ratio as a percentage; for example, 0.25 becomes 25%. */
export function formatPercentage(
  value: number,
  locale: Locale,
  options: PercentageFormattingOptions = {},
): string {
  assertFinite(value);
  return new Intl.NumberFormat(formattingLocales[locale], {
    ...options,
    style: "percent",
    numberingSystem: "latn",
  }).format(value);
}

/** Format a finite number using locale-aware compact notation such as 1K or 1M. */
export function formatCompactNumber(
  value: number,
  locale: Locale,
  options: CompactNumberFormattingOptions = {},
): string {
  assertFinite(value);
  return new Intl.NumberFormat(formattingLocales[locale], {
    ...options,
    style: "decimal",
    notation: "compact",
    numberingSystem: "latn",
  }).format(value);
}
