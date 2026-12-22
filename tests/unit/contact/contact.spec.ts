import { siteConfig } from "@/config/site";
import { expect, test } from "@playwright/test";

import { contactLimits, validateContact } from "@/features/contact/contact.validation";
import { buildContactConfirmation, buildContactNotification } from "@/features/contact/services/notifications";
import { readContactForm } from "@/features/contact/services/submission";
import { HONEYPOT_FIELD, isHoneypotTripped } from "@/utils/honeypot";

const valid = {
  name: "  Amira   Ben Salah ",
  email: " Amira@Example.COM ",
  company: "  Atlas  Studio ",
  message: "We would like a multilingual website for our studio.",
  locale: "fr",
};

test("normalizes a valid request", () => {
  expect(validateContact(valid)).toEqual({
    ok: true,
    request: {
      name: "Amira Ben Salah",
      email: "amira@example.com",
      company: "Atlas Studio",
      message: "We would like a multilingual website for our studio.",
      locale: "fr",
    },
  });
});

test("company is optional", () => {
  const result = validateContact({ ...valid, company: "   " });
  expect(result.ok && result.request.company).toBeUndefined();
});

test("reports an error code per invalid field and nothing for valid ones", () => {
  expect(validateContact({ name: "", email: "not-an-email", company: "x".repeat(121), message: "Too short" })).toEqual({
    ok: false,
    errors: { name: "required", email: "invalid", company: "tooLong", message: "tooShort" },
  });
  expect(validateContact({ ...valid, email: "" })).toEqual({ ok: false, errors: { email: "required" } });
});

test("enforces the shared length limits", () => {
  expect(validateContact({ ...valid, message: "m".repeat(contactLimits.message.max) }).ok).toBe(true);
  expect(validateContact({ ...valid, message: "m".repeat(contactLimits.message.max + 1) })).toEqual({
    ok: false,
    errors: { message: "tooLong" },
  });
});

test("names cannot inject email headers; messages keep their line breaks", () => {
  const multiline = validateContact({ ...valid, name: "Amira\r\nBcc: attacker@example.com" });
  expect(multiline.ok && multiline.request.name).toBe("Amira Bcc: attacker@example.com");
  expect(validateContact({ ...valid, name: "Amira\u0007" })).toEqual({ ok: false, errors: { name: "invalid" } });
  const message = validateContact({ ...valid, message: "First line\nSecond line" });
  expect(message.ok && message.request.message).toBe("First line\nSecond line");
});

test("unknown locale falls back to English; non-string input never throws", () => {
  const result = validateContact({ ...valid, locale: "de" });
  expect(result.ok && result.request.locale).toBe("en");
  expect(validateContact({ name: 42, email: null, message: { text: "hi" } }).ok).toBe(false);
});

test("reads only the contact fields and detects the honeypot", () => {
  const form = new FormData();
  form.set("name", "Amira");
  form.set("email", "amira@example.com");
  form.set("message", "Hello there, team!");
  form.set("locale", "ar");
  form.set("admin", "true");
  form.set("company", new Blob(["file"]));
  expect(readContactForm(form)).toEqual({ name: "Amira", email: "amira@example.com", company: "", message: "Hello there, team!", locale: "ar" });
});

test("missing and empty contact fields are returned as empty strings", () => {
  const form = new FormData();
  form.set("name", "");
  expect(readContactForm(form)).toEqual({ name: "", email: "", company: "", message: "", locale: "" });
});

test("only an untouched honeypot passes: one empty value, exactly as the form sends it", () => {
  const honeypot = (...values: (string | Blob)[]) => {
    const form = new FormData();
    for (const value of values) form.append(HONEYPOT_FIELD, value);
    return isHoneypotTripped(form);
  };
  expect(honeypot("")).toBe(false);
  expect(honeypot("http://spam.example")).toBe(true);
  expect(honeypot(" ")).toBe(true);
  expect(honeypot("", "")).toBe(true);
  expect(honeypot(new Blob([""]))).toBe(true);
  /* Missing entirely: a script posting without the form. */
  expect(honeypot()).toBe(true);
});

test("normalization: line breaks, control and bidi characters, Unicode forms, character counts", () => {
  const result = validateContact({
    ...valid,
    name: "Am\u202eira\u2066 Ben",
    company: "Cafe\u0301\tStudio",
    message: "First line\r\nSecond\u0000 line\rThird\u000b line",
  });
  expect(result).toMatchObject({
    ok: true,
    request: { name: "Amira Ben", company: "Café Studio", message: "First line\nSecond line\nThird line" },
  });
  /* Two emoji are two characters, as PostgreSQL counts them, not four UTF-16 units. */
  expect(validateContact({ ...valid, name: "😀😀" }).ok).toBe(true);
  expect(validateContact({ ...valid, name: "😀" })).toEqual({ ok: false, errors: { name: "tooShort" } });
  expect(validateContact({ ...valid, message: "😀".repeat(contactLimits.message.max) }).ok).toBe(true);
  expect(validateContact({ ...valid, email: "amira\u0007@example.com" })).toEqual({ ok: false, errors: { email: "invalid" } });
});

test("HTML and SQL-like input is accepted as plain text and never changed", () => {
  const name = `<img src=x onerror=alert(1)> O'Brien`;
  const message = `'; DROP TABLE contact_submissions; -- <script>alert("x")</script>`;
  const result = validateContact({ ...valid, name, message });
  expect(result).toMatchObject({ ok: true, request: { name, message } });
});

test("the team notification includes a branded HTML email, plain-text fallback, and visitor reply", () => {
  const notification = buildContactNotification(
    { name: "Amira Ben Salah", email: "amira@example.com", company: "Atlas Studio", message: "Hello.", locale: "ar", id: "ref-1", createdAt: new Date("2026-12-01T10:00:00Z") },
    ["team@example.com"],
  );
  expect(notification).toMatchObject({
    to: ["team@example.com"],
    subject: "New contact request from Amira Ben Salah",
    replyTo: "amira@example.com",
    text: ["Name: Amira Ben Salah", "Email: amira@example.com", "Company: Atlas Studio", "Language: ar", "Received: 2026-12-01T10:00:00.000Z", "Reference: ref-1", "", "Hello."].join("\n"),
  });
  expect(notification.html).toContain("cid:site-logo");
  expect(notification.inlineLogo).toBe(true);
  expect(notification.html).toContain("New message from Amira Ben Salah");
  expect(notification.html).toContain("dir=\"auto\"");
  expect(notification.html).toContain("mailto:amira@example.com");
});


test("customer confirmations use the visitor's language and escape their name", () => {
  for (const locale of ["en", "fr", "ar"] as const) {
    const confirmation = buildContactConfirmation({ name: "<Amira>", email: "amira@example.com", message: "Hello there", locale, id: "ref-1", createdAt: new Date() });
    expect(confirmation.to).toEqual(["amira@example.com"]);
    expect(confirmation.replyTo).toBe(siteConfig.contact.email);
    expect(confirmation.subject).toContain(siteConfig.name);
    expect(confirmation.text).toContain(siteConfig.name);
    expect(confirmation.html).toContain("&lt;Amira&gt;");
    expect(confirmation.html).toContain(`lang="${locale}"`);
    expect(confirmation.html).toContain("cid:site-logo");
    expect(confirmation.text).toContain("ref-1");
  }
});
