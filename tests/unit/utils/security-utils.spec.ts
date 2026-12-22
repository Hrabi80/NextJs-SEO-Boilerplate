import { expect, test } from "@playwright/test";
import { describeError } from "@/utils/errors";
import { rateLimitAddress } from "@/utils/ip";

test("rate-limit address: valid IPs only, last proxy entry, IPv6 per /64", () => {
  expect(rateLimitAddress("203.0.113.7")).toBe("203.0.113.7");
  expect(rateLimitAddress(" 198.51.100.1, 203.0.113.7 ")).toBe("203.0.113.7");
  expect(rateLimitAddress("::ffff:203.0.113.7")).toBe("203.0.113.7");
  expect(rateLimitAddress("2001:db8:85a3:0042:1000:8a2e:370:7334")).toBe("2001:db8:85a3:42::/64");
  expect(rateLimitAddress("2001:db8::1")).toBe("2001:db8:0:0::/64");
  expect(rateLimitAddress("2001:db8::2")).toBe(rateLimitAddress("2001:db8:0:0:ffff::9"));
  for (const invalid of [null, undefined, "", "unknown", "203.0.113.999", "<script>", "1.2.3.4; DROP TABLE"]) {
    expect(rateLimitAddress(invalid)).toBeNull();
  }
});

test("describeError keeps name, code and message, never extra fields such as pg's row detail", () => {
  const error = Object.assign(new Error('new row violates check constraint "name_check"'), {
    name: "DatabaseError",
    code: "23514",
    detail: "Failing row contains (Amira, amira@example.com, secret message).",
  });
  const description = describeError(error);
  expect(description).toBe('DatabaseError 23514: new row violates check constraint "name_check"');
  expect(description).not.toContain("amira@example.com");
  expect(describeError("boom")).toBe("Unknown error");
});
