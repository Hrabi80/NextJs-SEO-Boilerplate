import { formattingLocales, type Locale } from "@/lib/locales";

/** Options for localized date formatting. UTC and the Gregorian calendar are defaults. */
export type DateFormattingOptions = Omit<Intl.DateTimeFormatOptions, "numberingSystem">;

type DateInput = Date | string;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-](\d{2}):(\d{2}))$/;

function parseDate(value: DateInput): Date {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) throw new RangeError("Invalid date: provide a valid Date object.");
    return value;
  }

  const dateParts = ISO_DATE.exec(value);
  const timestampParts = ISO_TIMESTAMP.exec(value);
  if (!dateParts && !timestampParts) {
    throw new RangeError("Invalid date: use YYYY-MM-DD or a timezone-qualified ISO 8601 timestamp.");
  }

  const [year, month, day] = (dateParts ?? timestampParts)!.slice(1, 4).map(Number);
  const calendarDate = new Date(0);
  calendarDate.setUTCHours(0, 0, 0, 0);
  calendarDate.setUTCFullYear(year, month - 1, day);
  if (
    month < 1 || month > 12 || day < 1 ||
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day
  ) {
    throw new RangeError("Invalid date: the ISO 8601 calendar date does not exist.");
  }

  if (timestampParts) {
    const [, , , , hour, minute, second, , , offsetHour, offsetMinute] = timestampParts;
    if (
      Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59 ||
      (offsetHour !== undefined && (Number(offsetHour) > 23 || Number(offsetMinute) > 59))
    ) {
      throw new RangeError("Invalid date: the ISO 8601 time or UTC offset is out of range.");
    }
  }

  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) throw new RangeError("Invalid date: timestamp is out of range.");
  return parsed;
}

function formatDateWithOptions(
  value: DateInput,
  locale: Locale,
  defaults: Intl.DateTimeFormatOptions,
  options: DateFormattingOptions,
): string {
  return new Intl.DateTimeFormat(formattingLocales[locale], {
    ...defaults,
    calendar: "gregory",
    timeZone: "UTC",
    ...options,
    numberingSystem: "latn",
  }).format(parseDate(value));
}

/** Format a Date or unambiguous ISO date as a localized long date. Invalid input throws RangeError. */
export function formatDate(
  value: DateInput,
  locale: Locale,
  options: DateFormattingOptions = {},
): string {
  return formatDateWithOptions(value, locale, { year: "numeric", month: "long", day: "numeric" }, options);
}

/** Format a Date or unambiguous ISO date as a localized compact date. Invalid input throws RangeError. */
export function formatShortDate(
  value: DateInput,
  locale: Locale,
  options: DateFormattingOptions = {},
): string {
  return formatDateWithOptions(value, locale, { dateStyle: "short" }, options);
}
