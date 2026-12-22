import { expect, test, type APIResponse, type Page } from "@playwright/test";
import pg from "pg";

/*
 * Contact form security against a real server and database. ISOLATED DATABASE ONLY (e.g. a
 * temporary Neon branch): it clears `rate_limits` and inspects `contact_submissions`.
 *
 *   # server: production build with the isolated DATABASE_URL, RATE_LIMIT_SECRET and
 *   #         TRUSTED_IP_HEADER=x-real-ip; without RESEND_* so no email is sent
 *   CONTACT_E2E_SUBMIT=1 CONTACT_E2E_DATABASE_URL=<same database> \
 *   SEMANTIC_BASE_URL=http://localhost:5950 SEMANTIC_SKIP_WEBSERVER=1 pnpm test:contact
 *
 * Requests are replayed from a captured browser submission, exactly as a script would send them.
 */

const databaseUrl = process.env.CONTACT_E2E_DATABASE_URL;
test.skip(process.env.CONTACT_E2E_SUBMIT !== "1" || !databaseUrl, "Set CONTACT_E2E_SUBMIT=1 and CONTACT_E2E_DATABASE_URL (isolated database)");
test.describe.configure({ mode: "serial" });

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: databaseUrl });
  await db.connect();
});
test.afterAll(async () => db?.end());
test.beforeEach(async () => {
  await db.query("DELETE FROM rate_limits");
});

/* Mirrors the server-only `contactRateLimits` in features/contact/services/security.ts. */
const contactRateLimits = { perVisitor: { limit: 5 }, perEmail: { limit: 3 } };

const run = Date.now().toString(36);
let ipCounter = 0;
/** A fresh documentation-range IP per call, so tests do not share per-visitor counters. */
const nextIp = () => `198.51.100.${(Date.now() + ipCounter++) % 250}`;
const emailFor = (label: string) => `security-${label}-${run}@example.com`;
const rowsFor = async (email: string) =>
  (await db.query("SELECT name, message, notification_status, notification_error, dedupe_key FROM contact_submissions WHERE email = $1", [email])).rows;
const counterCount = async () => Number((await db.query("SELECT count(*) FROM rate_limits")).rows[0].count);

type Captured = { url: string; headers: Record<string, string>; body: string };
const TEMPLATE = { name: "Template Name", email: "template@example.com", message: "Template message body for replay." };

/** Submit the real form once, capturing the Server Action request without letting it reach the server. */
async function captureSubmission(page: Page): Promise<Captured> {
  await page.goto("/contact");
  await page.getByRole("textbox", { name: "Full name" }).fill(TEMPLATE.name);
  await page.getByRole("textbox", { name: "Email address" }).fill(TEMPLATE.email);
  await page.getByRole("textbox", { name: /How can we help/ }).fill(TEMPLATE.message);
  let resolve: (value: Captured) => void;
  const captured = new Promise<Captured>((done) => (resolve = done));
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (request.method() !== "POST" || !request.headers()["next-action"]) return route.continue();
    const headers = request.headers();
    delete headers["content-length"];
    resolve({ url: request.url(), headers, body: request.postData() ?? "" });
    await route.abort();
  });
  await page.getByRole("button", { name: "Send message" }).click();
  const result = await captured;
  await page.unroute("**/*");
  return result;
}

/** Replay the captured action with other values, as a script would. */
function replay(
  page: Page,
  captured: Captured,
  values: Partial<typeof TEMPLATE> & { website?: string; omitHoneypot?: boolean },
  options: { ip?: string; headers?: Record<string, string>; body?: string } = {},
): Promise<APIResponse> {
  let body = captured.body;
  for (const field of ["name", "email", "message"] as const) {
    if (values[field] !== undefined) body = body.replaceAll(TEMPLATE[field], values[field]);
  }
  /* Form fields are sent as `_1_<name>` parts. */
  if (values.website) body = body.replace(/(name="_\d+_website"\r\n\r\n)/, `$1${values.website}`);
  if (values.omitHoneypot) body = body.replace(/--[^\r\n]+\r\nContent-Disposition: form-data; name="_\d+_website"\r\n\r\n\r\n/, "");
  return page.request.post(captured.url, {
    headers: { ...captured.headers, ...(options.ip ? { "x-real-ip": options.ip } : {}), ...options.headers },
    data: options.body ?? body,
    failOnStatusCode: false,
  });
}
const statusOf = async (response: APIResponse) => /"status":"(\w+)"/.exec(await response.text())?.[1];

test("a legitimate submission is stored once, with its notification outcome recorded", async ({ page }) => {
  const email = emailFor("legit");
  await page.setExtraHTTPHeaders({ "x-real-ip": nextIp() });
  await page.goto("/contact");
  await page.getByRole("textbox", { name: "Full name" }).fill("Legit Visitor");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("textbox", { name: /How can we help/ }).fill("A genuine request for a new website.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".cs-toaster ol")).toContainText("Message sent");
  const rows = await rowsFor(email);
  expect(rows).toHaveLength(1);
  expect(["sent", "failed"]).toContain(rows[0].notification_status);
  expect(rows[0].dedupe_key).toMatch(/^[\w-]{43}$/);
});

test("identical and concurrent submissions store one request and notify once", async ({ page }) => {
  const captured = await captureSubmission(page);
  const email = emailFor("duplicate");
  const ip = nextIp();
  /* As many simultaneous copies as the per-email limit allows: every one must see success. */
  const responses = await Promise.all(Array.from({ length: contactRateLimits.perEmail.limit }, () => replay(page, captured, { email }, { ip })));
  expect(new Set(await Promise.all(responses.map(statusOf)))).toEqual(new Set(["success"]));
  const rows = await rowsFor(email);
  expect(rows).toHaveLength(1);
  /* One notification attempt, recorded on the single row. */
  expect(rows[0].notification_status).not.toBe("pending");
  /* Same email, different message: a new request (counters reset; duplicates counted against the limit). */
  await db.query("DELETE FROM rate_limits");
  expect(await statusOf(await replay(page, captured, { email, message: "A different follow-up message." }, { ip }))).toBe("success");
  expect(await rowsFor(email)).toHaveLength(2);
});

test("one visitor is limited: the extra submission is refused, kept in the form and not stored", async ({ page }) => {
  const captured = await captureSubmission(page);
  const ip = nextIp();
  const { limit } = contactRateLimits.perVisitor;
  for (let i = 0; i < limit; i++) {
    expect(await statusOf(await replay(page, captured, { email: emailFor(`visitor-${i}`), message: `Visitor message number ${i}.` }, { ip }))).toBe("success");
  }

  /* The browser, from the same address: localized warning, values kept, nothing stored. */
  const email = emailFor("visitor-blocked");
  await page.setExtraHTTPHeaders({ "x-real-ip": ip });
  await page.goto("/contact");
  await page.getByRole("textbox", { name: "Full name" }).fill("Blocked Visitor");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("textbox", { name: /How can we help/ }).fill("This one is over the limit.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".cs-toaster ol")).toContainText("Please wait before sending another message");
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("Blocked Visitor");
  await expect(page.getByRole("textbox", { name: /How can we help/ })).toHaveValue("This one is over the limit.");
  expect(await rowsFor(email)).toHaveLength(0);

  /* Another visitor is unaffected. */
  expect(await statusOf(await replay(page, captured, { email: emailFor("other-visitor") }, { ip: nextIp() }))).toBe("success");
});

test("one email address is limited across visitors, and limits expire", async ({ page }) => {
  const captured = await captureSubmission(page);
  const email = emailFor("per-email");
  const { limit } = contactRateLimits.perEmail;
  for (let i = 0; i < limit; i++) {
    expect(await statusOf(await replay(page, captured, { email, message: `Per-email message number ${i}.` }, { ip: nextIp() }))).toBe("success");
  }
  expect(await statusOf(await replay(page, captured, { email, message: "One message too many." }, { ip: nextIp() }))).toBe("rateLimited");
  expect(await rowsFor(email)).toHaveLength(limit);

  /* Let every window pass: counters reset and expired rows are cleaned up. */
  await db.query("UPDATE rate_limits SET expires_at = now() - interval '1 second'");
  expect(await statusOf(await replay(page, captured, { email, message: "Allowed again after the window." }, { ip: nextIp() }))).toBe("success");
  expect(Number((await db.query("SELECT count(*) FROM rate_limits WHERE expires_at <= now()")).rows[0].count)).toBe(0);
  expect(Number((await db.query("SELECT max(hits) FROM rate_limits")).rows[0].max)).toBe(1);
  expect(await rowsFor(email)).toHaveLength(limit + 1);
});

test("rate-limit counters hold no raw IP address or email", async ({ page }) => {
  const captured = await captureSubmission(page);
  const ip = "203.0.113.77";
  const email = emailFor("privacy");
  await replay(page, captured, { email }, { ip });
  const keys: string[] = (await db.query("SELECT key FROM rate_limits")).rows.map((row) => row.key);
  expect(keys).toHaveLength(3);
  for (const key of keys) {
    expect(key).toMatch(/^contact-(ip|email|site):[\w-]{43}$/);
    expect(key).not.toContain(ip);
    expect(key).not.toContain(email);
  }
});

test("HTML and SQL-like input is stored verbatim and shown back as text", async ({ page }) => {
  const captured = await captureSubmission(page);
  const email = emailFor("malicious");
  const name = `<img src=x onerror=alert(1)> O'Brien`;
  const message = `'; DROP TABLE contact_submissions; -- <script>alert("x")</script>`;
  expect(await statusOf(await replay(page, captured, { name, email, message }, { ip: nextIp() }))).toBe("success");
  const rows = await rowsFor(email);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ name, message });
  expect(Number((await db.query("SELECT count(*) FROM contact_submissions")).rows[0].count)).toBeGreaterThan(1);

  /* Echoed back into the form after a refusal: plain text, nothing executes. */
  let dialogs = 0;
  page.on("dialog", (dialog) => {
    dialogs++;
    return dialog.dismiss();
  });
  const ip = nextIp();
  for (let i = 0; i < contactRateLimits.perVisitor.limit; i++) await replay(page, captured, { email: emailFor(`fill-${i}`), message: `Filler message ${i}.` }, { ip });
  await page.setExtraHTTPHeaders({ "x-real-ip": ip });
  await page.goto("/contact");
  await page.getByRole("textbox", { name: "Full name" }).fill(name);
  await page.getByRole("textbox", { name: "Email address" }).fill(emailFor("malicious-echo"));
  await page.getByRole("textbox", { name: /How can we help/ }).fill(message);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".cs-toaster ol")).toContainText("Please wait");
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue(name);
  await expect(page.locator("main img[src=x]")).toHaveCount(0);
  expect(dialogs).toBe(0);
});

test("rejected requests write nothing and count nothing: honeypot, invalid, cross-origin, oversized", async ({ page }) => {
  const captured = await captureSubmission(page);
  const ip = nextIp();

  const honeypot = emailFor("honeypot");
  expect(await statusOf(await replay(page, captured, { email: honeypot, website: "http://spam.example" }, { ip }))).toBe("success");
  expect(await rowsFor(honeypot)).toHaveLength(0);
  const noHoneypot = emailFor("no-honeypot");
  expect(await statusOf(await replay(page, captured, { email: noHoneypot, omitHoneypot: true }, { ip }))).toBe("success");
  expect(await rowsFor(noHoneypot)).toHaveLength(0);

  const invalid = emailFor("invalid");
  expect(await statusOf(await replay(page, captured, { email: invalid, message: "Too short" }, { ip }))).toBe("invalid");
  expect(await rowsFor(invalid)).toHaveLength(0);

  const crossOrigin = emailFor("cross-origin");
  const foreign = await replay(page, captured, { email: crossOrigin }, { ip, headers: { origin: "https://attacker.example" } });
  expect(foreign.status()).toBe(500);
  expect(await statusOf(foreign)).toBeUndefined();
  expect(await rowsFor(crossOrigin)).toHaveLength(0);

  const oversized = emailFor("oversized");
  const huge = captured.body.replaceAll(TEMPLATE.email, oversized).replace(TEMPLATE.message, "x".repeat(200_000));
  const tooLarge = await replay(page, captured, {}, { ip, body: huge });
  expect(tooLarge.ok()).toBe(false);
  expect(await rowsFor(oversized)).toHaveLength(0);

  /* None of them reached the rate limiter. */
  expect(await counterCount()).toBe(0);
});
