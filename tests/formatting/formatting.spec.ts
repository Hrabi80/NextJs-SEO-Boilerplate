import { expect, test } from "@playwright/test";
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercentage,
  formatShortDate,
} from "@/utils/formatting";

function normalized(value: string): string {
  return value
    .replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/[\u00a0\u202f]/g, " ")
    .trim();
}

test("long dates preserve localized language and Gregorian date parts", () => {
  expect(normalized(formatDate("2026-11-30", "en"))).toBe("November 30, 2026");
  expect(normalized(formatDate("2026-11-30", "fr"))).toBe("30 novembre 2026");
  expect(normalized(formatDate("2026-11-30", "ar"))).toBe("30 نوفمبر 2026");
  expect(normalized(formatDate("2026-11-30", "ar"))).not.toMatch(/[٠-٩]/);
});

test("short dates and explicit options use native date formatting", () => {
  const shortDate = normalized(formatShortDate("2026-11-30", "en"));
  expect(shortDate.length).toBeLessThan(normalized(formatDate("2026-11-30", "en")).length);
  expect(shortDate).toMatch(/\d/);
  expect(shortDate).not.toContain("November");
  expect(normalized(formatDate("2026-11-30", "en", { month: "2-digit" }))).toBe("11/30/2026");
  expect(normalized(formatDate("2026-11-30", "fr", { month: "long", timeZone: "Pacific/Auckland" })))
    .toBe("30 novembre 2026");
});

test("date-only strings are UTC and timestamp display honors the selected timezone", () => {
  const timestamp = "2026-01-01T00:30:00+02:00";
  expect(normalized(formatDate(timestamp, "en", { month: "2-digit", timeZone: "UTC" }))).toBe("12/31/2025");
  expect(normalized(formatDate(timestamp, "en", { month: "2-digit", timeZone: "Asia/Tokyo" }))).toContain("2026");
  expect(formatDate("2026-01-01", "en")).toBe(formatDate(new Date("2026-01-01T00:00:00Z"), "en"));
});

test("invalid and ambiguous date inputs throw RangeError", () => {
  for (const value of ["11/30/2026", "2026-02-30", "2026-11-30T12:00:00", "not a date"]) {
    expect(() => formatDate(value, "en")).toThrow(RangeError);
  }
  expect(() => formatDate(new Date(Number.NaN), "en")).toThrow(RangeError);
});

test("localized numbers preserve grouping, decimals, signs, zero, and Western digits", () => {
  expect(formatNumber(12_500.25, "en")).toContain("12,500.25");
  expect(normalized(formatNumber(12_500.25, "fr"))).toContain("12 500,25");
  expect(normalized(formatNumber(12_500.25, "ar"))).toContain("12,500.25");
  expect(formatNumber(12_500.25, "ar")).not.toMatch(/[٠-٩]/);
  expect(formatNumber(-42.5, "en")).toContain("-42.5");
  expect(formatNumber(0, "en")).toBe("0");
  expect(formatNumber(1_000_000, "en")).toContain("1,000,000");
  expect(formatNumber(1.2, "en", { maximumFractionDigits: 0 })).toBe("1");
  expect(() => formatNumber(Number.NaN, "en")).toThrow(RangeError);
  expect(() => formatNumber(Number.POSITIVE_INFINITY, "en")).toThrow(RangeError);
});

test("currency requires and applies explicit ISO codes with localized output", () => {
  expect(formatCurrency(1500, "fr", "EUR")).toContain("1");
  expect(formatCurrency(1500, "fr", "EUR")).toContain("500");
  expect(formatCurrency(1500, "ar", "TND")).not.toMatch(/[٠-٩]/);
  expect(formatCurrency(1500, "en", "USD", { maximumFractionDigits: 0 })).not.toContain(".");
  expect(() => formatCurrency(Number.NaN, "en", "USD")).toThrow(RangeError);
  expect(() => formatCurrency(1, "en", "not-a-currency")).toThrow(RangeError);
});

test("percentages use ratio semantics and compact numbers use native notation", () => {
  expect(formatPercentage(0.25, "en")).toBe("25%");
  expect(formatPercentage(0.98, "ar")).not.toMatch(/[٠-٩]/);
  expect(formatPercentage(-0.25, "en")).toContain("-25");
  expect(formatCompactNumber(1_200_000, "en")).toMatch(/1\.2M/i);
  expect(formatCompactNumber(1_200_000, "fr")).toMatch(/1,2\s?M/i);
  expect(formatCompactNumber(1_200_000, "en", { maximumFractionDigits: 0 })).toMatch(/1M/i);
  expect(() => formatPercentage(Number.NaN, "en")).toThrow(RangeError);
  expect(() => formatCompactNumber(Number.NEGATIVE_INFINITY, "en")).toThrow(RangeError);
});
