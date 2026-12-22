import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Form foundation checks on the design-system preview (/design-system). The previews post to
 * a validation-only Server Action, so these tests never store data or send email.
 */

const preview = (page: Page, locale: "en" | "ar") => page.getByTestId(`preview-${locale}-form`);

test.beforeEach(async ({ page }) => {
  await page.goto("/design-system");
});

test("CSField wires labels, hints, errors and required state", async ({ page }) => {
  const name = page.getByRole("textbox", { name: "Name", exact: true });
  await expect(name).toHaveAttribute("aria-required", "true");
  await expect(name).not.toHaveAttribute("required", "");
  await expect(name).toHaveAttribute("aria-describedby", "name-hint");
  await expect(page.locator("label[for='name'] [aria-hidden='true']")).toHaveText("*");

  const details = page.getByRole("textbox", { name: "Details" });
  await expect(details).toHaveAttribute("aria-invalid", "true");
  await expect(details).toHaveAttribute("aria-describedby", "details-error");
  await expect(page.locator("#details-error")).toHaveText("Please add a little more detail.");
  const border = await details.evaluate((element) => getComputedStyle(element).borderColor);
  const danger = await details.evaluate(() => {
    const probe = document.createElement("span");
    probe.className = "text-danger";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(border).toBe(danger);

  await expect(page.getByRole("textbox", { name: "Disabled field" })).toBeDisabled();
});

test("inline checkbox fields toggle from their label and expose errors", async ({ page }) => {
  const terms = page.getByRole("checkbox", { name: "Agree to the terms" });
  await page.locator("label[for='terms']").click();
  await expect(terms).toBeChecked();
  await expect(terms).toHaveAttribute("aria-describedby", "terms-hint");

  const privacy = page.getByRole("checkbox", { name: "Agree to the privacy policy" });
  await expect(privacy).toHaveAttribute("aria-invalid", "true");
  await expect(privacy).toHaveAttribute("aria-describedby", "terms-error-error");
});

/* Count submissions to the preview Server Action. */
function countPosts(page: Page) {
  const counter = { posts: 0 };
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/design-system") counter.posts += 1;
  });
  return counter;
}

test("an empty submission reaches the server and shows required field errors", async ({ page }) => {
  const form = preview(page, "en");
  const counter = countPosts(page);
  await expect(form).toHaveAttribute("novalidate", "");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.locator("#preview-en-name-error")).toHaveText("This field is required.");
  await expect(form.locator("#preview-en-email-error")).toHaveText("This field is required.");
  await expect(form.locator("#preview-en-message-error")).toHaveText("This field is required.");
  await expect(form.locator("#preview-en-company-error")).toHaveCount(0);
  await expect(form.getByRole("textbox", { name: "Full name" })).toBeFocused();
  expect(counter.posts).toBe(1);
});

test("typing and leaving a field waits for submission to validate", async ({ page }) => {
  const form = preview(page, "en");
  const counter = countPosts(page);
  await form.getByRole("textbox", { name: "Email address" }).fill("amira@");
  await form.getByRole("textbox", { name: "Company" }).focus();
  await expect(form.locator("#preview-en-email-error")).toHaveCount(0);
  expect(counter.posts).toBe(0);
});

test("a corrected field error clears after resubmission", async ({ page }) => {
  const form = preview(page, "en");
  const email = form.getByRole("textbox", { name: "Email address" });
  const submit = form.getByRole("button", { name: "Send message" });
  await email.fill("amira@");
  await submit.click();
  await expect(form.locator("#preview-en-email-error")).toHaveText("Enter a valid email address, like name@example.com.");
  await email.fill("amira@example.com");
  await submit.click();
  await expect(form.locator("#preview-en-email-error")).toHaveCount(0);
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
});

test("invalid values are flagged with translated messages, kept, and the first one is focused", async ({ page }) => {
  const form = preview(page, "en");
  const counter = countPosts(page);
  await form.getByRole("textbox", { name: "Full name" }).fill("A");
  await form.getByRole("textbox", { name: "Email address" }).fill("not-an-email");
  await form.getByRole("textbox", { name: /How can we help/ }).fill("Too short");
  await form.getByRole("button", { name: "Send message" }).click();

  const name = form.getByRole("textbox", { name: "Full name" });
  await expect(form.locator("#preview-en-name-error")).toHaveText("Enter at least 2 characters.");
  await expect(form.locator("#preview-en-email-error")).toHaveText("Enter a valid email address, like name@example.com.");
  await expect(form.locator("#preview-en-message-error")).toHaveText("Enter at least 10 characters.");
  await expect(form.locator("#preview-en-company-error")).toHaveCount(0);
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveValue("A");
  await expect(form.getByRole("textbox", { name: "Email address" })).toHaveValue("not-an-email");
  await expect(form.getByRole("textbox", { name: /How can we help/ })).toHaveValue("Too short");
  await expect(name).toBeFocused();
  expect(counter.posts).toBe(1);
});

test("the submit button shows a pending state, then a valid submission succeeds", async ({ page }) => {
  const form = preview(page, "en");
  await form.getByRole("textbox", { name: "Full name" }).fill("Amira Ben Salah");
  await form.getByRole("textbox", { name: "Email address" }).fill("amira@example.com");
  await form.getByRole("textbox", { name: /How can we help/ }).fill("We would like a multilingual website.");

  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/design-system", async (route) => {
    if (route.request().method() === "POST") await held;
    await route.continue();
  });
  await form.getByRole("button", { name: "Send message" }).click();
  const pending = form.getByRole("button", { name: "Sending…" });
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAttribute("aria-busy", "true");
  release();

  await expect(form.getByRole("status")).toHaveText("Validation passed. Preview only: nothing was sent.");
  await expect(form.getByRole("button", { name: "Send message" })).toBeEnabled();
});

test("the honeypot stays out of reach of people and assistive technology", async ({ page }) => {
  const honeypot = preview(page, "en").locator("input[name='website']");
  await expect(honeypot).toHaveAttribute("tabindex", "-1");
  await expect(honeypot).toHaveValue("");
  expect(await honeypot.evaluate((input) => input.closest("[aria-hidden='true']") !== null)).toBe(true);
  await expect(preview(page, "en").getByRole("textbox")).toHaveCount(4);
});

test("Arabic preview is right-to-left with Arabic messages and Western digits", async ({ page }) => {
  const form = preview(page, "ar");
  expect(await form.evaluate((element) => getComputedStyle(element).direction)).toBe("rtl");
  await expect(form.getByRole("textbox", { name: "البريد الإلكتروني" })).toHaveAttribute("dir", "ltr");
  await form.getByRole("textbox", { name: "الاسم الكامل" }).fill("A");
  await form.getByRole("button", { name: "إرسال الرسالة" }).click();
  await expect(form.locator("#preview-ar-name-error")).toHaveText("يجب ألا يقل عدد الأحرف عن 2.");
  await expect(form.locator("#preview-ar-email-error")).toHaveText("هذا الحقل مطلوب.");
});

test("form fields have no axe WCAG 2.2 A/AA violations", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .include("#form")
    .include("[data-testid='preview-en-form']")
    .include("[data-testid='preview-ar-form']")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
});
