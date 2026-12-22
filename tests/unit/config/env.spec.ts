import { siteConfig } from "@/config/site";
import { expect, test } from "@playwright/test";
import { ConfigError, getContactRecipients, getDatabaseUrl, getEmailConfig, getRateLimitSecret, getTrustedIpHeader } from "@/config/env";

const message = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ConfigError);
    return (error as Error).message;
  }
  throw new Error("expected a ConfigError");
};

test("database URL: required, postgres only, value never echoed", () => {
  expect(getDatabaseUrl({ DATABASE_URL: " postgres://localhost/app " })).toBe("postgres://localhost/app");
  expect(message(() => getDatabaseUrl({}))).toBe("DATABASE_URL is not set. See .env.example.");
  expect(message(() => getDatabaseUrl({ DATABASE_URL: "   " }))).toBe("DATABASE_URL is not set. See .env.example.");
  const wrong = message(() => getDatabaseUrl({ DATABASE_URL: "mysql://user:hunter2@host/db" }));
  expect(wrong).toContain("must start with postgres://");
  expect(wrong).not.toContain("hunter2");
});

test("email: both or neither, with a valid key and sender", () => {
  expect(getEmailConfig({})).toBeNull();
  expect(getEmailConfig({ RESEND_API_KEY: "re_123", CONTACT_EMAIL_FROM: "Example Studio <contact@mail.example.com>" })).toEqual({
    apiKey: "re_123",
    from: "Example Studio <contact@mail.example.com>",
  });
  expect(message(() => getEmailConfig({ CONTACT_EMAIL_FROM: "a@b.co" }))).toContain("RESEND_API_KEY");
  expect(message(() => getEmailConfig({ RESEND_API_KEY: "sk_live", CONTACT_EMAIL_FROM: "a@b.co" }))).toContain("RESEND_API_KEY");
  expect(message(() => getEmailConfig({ RESEND_API_KEY: "re_123" }))).toContain("CONTACT_EMAIL_FROM");
  expect(message(() => getEmailConfig({ RESEND_API_KEY: "re_123", CONTACT_EMAIL_FROM: "Example Studio" }))).toContain("CONTACT_EMAIL_FROM");
});

test("recipients: optional list, defaulting to the site contact email", () => {
  expect(getContactRecipients({})).toEqual([siteConfig.contact.email]);
  expect(getContactRecipients({ CONTACT_EMAIL_TO: "a@example.com, b@example.com" })).toEqual(["a@example.com", "b@example.com"]);
  expect(message(() => getContactRecipients({ CONTACT_EMAIL_TO: "a@example.com, nope" }))).toContain("CONTACT_EMAIL_TO");
});

test("rate-limit secret: required in production, at least 32 characters, never echoed", () => {
  const secret = "s".repeat(32);
  expect(getRateLimitSecret({ RATE_LIMIT_SECRET: secret, NODE_ENV: "production" })).toBe(secret);
  expect(getRateLimitSecret({ NODE_ENV: "development" })).toBeTruthy();
  expect(message(() => getRateLimitSecret({ NODE_ENV: "production" }))).toBe("RATE_LIMIT_SECRET is not set. See .env.example.");
  const short = message(() => getRateLimitSecret({ RATE_LIMIT_SECRET: "hunter2" }));
  expect(short).toContain("at least 32 characters");
  expect(short).not.toContain("hunter2");
});

test("trusted IP header: explicit setting, Vercel default, otherwise none", () => {
  expect(getTrustedIpHeader({})).toBeNull();
  expect(getTrustedIpHeader({ VERCEL: "1" })).toBe("x-real-ip");
  expect(getTrustedIpHeader({ TRUSTED_IP_HEADER: "CF-Connecting-IP", VERCEL: "1" })).toBe("cf-connecting-ip");
  expect(message(() => getTrustedIpHeader({ TRUSTED_IP_HEADER: "x-real-ip: 1.2.3.4" }))).toContain("TRUSTED_IP_HEADER");
});
