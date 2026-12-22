import { siteConfig } from "@/config/site";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Contact page and form. Run against a production build:
 *
 *   SEMANTIC_BASE_URL=http://localhost:3000 SEMANTIC_SKIP_WEBSERVER=1 pnpm test:contact
 *
 * - Always safe: rendering, structured data, server validation, honeypot.
 *   Validation errors and honeypot submissions never reach the database.
 * - Storing requests: set CONTACT_E2E_SUBMIT=1, ONLY when the server uses an isolated
 *   database (e.g. a Neon branch) and a safe email setup.
 */

const submissionsAllowed = process.env.CONTACT_E2E_SUBMIT === "1";
const form = (page: Page) => page.locator("form").filter({ has: page.locator("input[name=locale]") });
const toastList = (page: Page) => page.locator(".cs-toaster ol");

async function fillValid(page: Page, email: string) {
  await page.getByRole("textbox", { name: "Full name" }).fill("Contact E2E");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("textbox", { name: "Company" }).fill("Example Studio QA");
  await page.getByRole("textbox", { name: /How can we help/ }).fill("Automated contact page verification. Please ignore.");
}

test("contact page renders the header, details, next steps and structured data", async ({ page }) => {
  const response = await page.goto("/contact");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Let’s talk about what your business needs.");
  await expect(page.getByRole("link", { name: siteConfig.contact.email })).toHaveAttribute("href", `mailto:${siteConfig.contact.email}`);
  await expect(page.getByText("What happens next")).toBeVisible();
  const types = await page
    .locator("script[type='application/ld+json']")
    .evaluateAll((scripts) => scripts.flatMap((script) => JSON.parse(script.textContent ?? "{}")["@graph"]?.map((node: { "@type": string }) => node["@type"]) ?? []));
  expect(types).toContain("ContactPage");
});

test("Arabic contact page is right-to-left and translated", async ({ page }) => {
  await page.goto("/ar/تواصل");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toHaveText("لنتحدث عمّا يحتاجه عملك.");
});

test("contact page has no axe WCAG 2.2 A/AA violations", async ({ page }) => {
  await page.goto("/contact");
  const results = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
});

test.describe("form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("fields, privacy notice and hidden fields are present", async ({ page }) => {
    await expect(form(page)).toBeVisible();
    /* Validation is ours only: the browser never validates. */
    await expect(form(page)).toHaveAttribute("novalidate", "");
    await expect(page.getByRole("textbox", { name: "Full name" })).toHaveAttribute("aria-required", "true");
    await expect(page.getByRole("textbox", { name: "Full name" })).not.toHaveAttribute("required", "");
    await expect(page.getByRole("textbox", { name: "Email address" })).toHaveAttribute("type", "email");
    await expect(page.getByRole("textbox", { name: "Company" })).not.toHaveAttribute("aria-required", "true");
    await expect(page.getByRole("link", { name: "privacy policy" })).toHaveAttribute("href", "/privacy");
    await expect(form(page).locator("input[name=locale]")).toHaveValue("en");
    await expect(form(page).locator("input[name=website]")).toHaveAttribute("tabindex", "-1");
  });

  test("server validation shows translated inline errors and preserves values without a toast", async ({ page }) => {
    await page.getByRole("textbox", { name: "Full name" }).fill("A");
    await page.getByRole("textbox", { name: "Email address" }).fill("not-an-email");
    const actionResponse = page.waitForResponse((response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    expect((await actionResponse).ok()).toBe(true);
    await expect(page.locator("#contact-name-error")).toHaveText("Enter at least 2 characters.");
    await expect(page.locator("#contact-email-error")).toHaveText("Enter a valid email address, like name@example.com.");
    await expect(page.locator("#contact-message-error")).toHaveText("This field is required.");
    await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("A");
    await expect(page.getByRole("textbox", { name: "Full name" })).toBeFocused();
    await expect(toastList(page)).toHaveCount(0);
  });

  test("Arabic validation messages are localized", async ({ page }) => {
    await page.goto("/ar/تواصل");
    await page.getByRole("button", { name: "إرسال الرسالة" }).click();
    await expect(page.locator("#contact-name-error")).toHaveText("هذا الحقل مطلوب.");
    await expect(form(page).locator("input[name=locale]")).toHaveValue("ar");
  });

  test("honeypot submissions look successful but are dropped", async ({ page }) => {
    await fillValid(page, "honeypot@example.com");
    await form(page).locator("input[name=website]").evaluate((input: HTMLInputElement) => (input.value = "http://spam.example"));
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(toastList(page)).toContainText("Message sent");
  });
});

test.describe("submissions (isolated database only)", () => {
  test.skip(!submissionsAllowed, "Set CONTACT_E2E_SUBMIT=1 against an isolated database");

  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("a valid request shows a pending state, a success toast and resets the form", async ({ page }) => {
    await fillValid(page, `contact-e2e-${Date.now()}@example.com`);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
    await expect(toastList(page)).toContainText("Message sent");
    await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("");
    await expect(page.getByRole("textbox", { name: /How can we help/ })).toHaveValue("");
  });
});
