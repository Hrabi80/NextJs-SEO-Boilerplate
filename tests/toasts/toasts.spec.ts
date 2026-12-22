import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Toast checks on the design-system preview (/design-system). Timers are driven with
 * Playwright's clock so auto-dismissal is tested deterministically.
 */

const toastList = (page: Page) => page.getByRole("list", { name: "Notifications" });
const toasts = (page: Page) => toastList(page).getByRole("listitem");
const trigger = (page: Page, label: string | RegExp) =>
  page.getByTestId("toast-preview").getByRole("button", { name: label });

async function submitContactHoneypot(page: Page) {
  // The honeypot path returns a toast without storing data or sending email.
  await page.locator("#contact-name").fill("Toast QA");
  await page.locator("#contact-email").fill("toast@example.com");
  await page.locator("#contact-message").fill("A notification test submission.");
  const form = page.locator("form").filter({ has: page.locator("input[name=website]") });
  await form.locator("input[name=website]").evaluate((input: HTMLInputElement) => (input.value = "https://example.com"));
  await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
}

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto("/design-system");
});

test("server HTML has the live regions and no toasts", async ({ request }) => {
  const html = await (await request.get("/design-system")).text();
  expect(html).toContain('class="cs-toaster"');
  expect(html).toMatch(/role="status" aria-live="polite"/);
  expect(html).toMatch(/role="alert"/);
  expect(html).not.toContain("cs-toast\"");
});

test("a success toast shows its content, is announced politely and dismisses itself", async ({ page }) => {
  await trigger(page, "Success toast").click();
  const item = toasts(page).first();
  await expect(item).toContainText("Message received");
  await expect(item).toContainText("Our team will get back to you within two business days.");
  await expect(item.getByRole("button", { name: "Dismiss notification: Message received" })).toBeVisible();
  await expect(page.locator(".cs-toaster").getByRole("status")).toHaveText(/Message received\. Our team will get back to you/);

  await page.clock.runFor(4000);
  await expect(item).toBeVisible();
  await page.clock.runFor(1500);
  await expect(toastList(page)).toHaveCount(0);
});

test("errors are announced assertively and stay until dismissed", async ({ page }) => {
  await trigger(page, /Error toast/).click();
  await expect(page.locator(".cs-toaster").getByRole("alert")).toHaveText(/Something went wrong\. Please try again or email us\./);
  await page.clock.runFor(60_000);
  await expect(toasts(page)).toHaveCount(1);
  await toasts(page).first().getByRole("button", { name: /Dismiss notification/ }).click();
  await expect(toastList(page)).toHaveCount(0);
});

test("hovering pauses auto-dismissal and the remaining time continues afterwards", async ({ page }) => {
  await trigger(page, /Short toast/).click();
  const item = toasts(page).first();
  await page.clock.runFor(1000);
  await item.hover();
  await page.clock.runFor(5000);
  await expect(item).toBeVisible();
  await page.mouse.move(10, 10);
  await page.clock.runFor(400);
  await expect(item).toBeVisible();
  await page.clock.runFor(300);
  await expect(toastList(page)).toHaveCount(0);
});

test("hover and focus each hold the pause until both are gone", async ({ page }) => {
  for (const leaveFirst of ["hover", "focus"] as const) {
    await trigger(page, /Short toast/).click();
    const item = toasts(page).first();
    const close = item.getByRole("button");
    await page.clock.runFor(600);
    await item.hover();
    await close.focus();

    const leave = {
      hover: () => page.mouse.move(10, 10),
      focus: () => close.evaluate((button) => button.blur()),
    };
    await leave[leaveFirst]();
    await page.clock.runFor(5000);
    await expect(item).toBeVisible();

    await leave[leaveFirst === "hover" ? "focus" : "hover"]();
    await page.clock.runFor(400);
    await expect(item).toBeVisible();
    await page.clock.runFor(800);
    await expect(toastList(page)).toHaveCount(0);
  }
});

test("removing the focused toast resumes the rest of the stack", async ({ page }) => {
  await trigger(page, /Error toast/).click();
  await trigger(page, /Short toast/).click();
  await toasts(page).first().getByRole("button").focus();
  await page.clock.runFor(5000);
  await expect(toasts(page)).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page.clock.runFor(2400);
  await expect(toastList(page)).toHaveCount(0);
});

test("the exit fallback removes a toast when the animation cannot run", async ({ page }) => {
  await trigger(page, /Error toast/).click();
  const item = toasts(page).first();
  await item.evaluate((element) => (element.style.animation = "none"));
  await item.getByRole("button").focus();
  await page.keyboard.press("Escape");
  await expect(item).toHaveAttribute("data-leaving", "true");
  await item.dispatchEvent("animationend", { animationName: "cs-toast-enter" });
  await expect(item).toHaveCount(1);
  await page.clock.runFor(450);
  await expect(toastList(page)).toHaveCount(0);
});

test("mixed batches use both live regions and repeated messages update the region text", async ({ page }) => {
  const polite = page.locator(".cs-toaster").getByRole("status");
  const assertive = page.locator(".cs-toaster").getByRole("alert");
  await page.getByTestId("toast-preview").evaluate((preview) => {
    for (const button of preview.querySelectorAll("button")) {
      if (/^(Info toast|Error toast)/.test(button.textContent ?? "")) button.click();
    }
  });
  await expect(polite).toHaveText("Draft saved");
  await expect(assertive).toContainText("Something went wrong");
  const initial = await polite.textContent();
  await trigger(page, "Info toast").click();
  await expect.poll(() => polite.textContent()).not.toBe(initial);
  await expect(polite).toHaveText("Draft saved");
});

test("Escape closes the focused toast", async ({ page }) => {
  await trigger(page, "Info toast").click();
  await toasts(page).first().getByRole("button", { name: /Dismiss notification/ }).focus();
  await page.keyboard.press("Escape");
  await expect(toastList(page)).toHaveCount(0);
});

test("the stack never shows more than three toasts and does not overlap", async ({ page }) => {
  for (let i = 0; i < 5; i += 1) await trigger(page, "Info toast").click();
  await expect(toasts(page)).toHaveCount(3);
  const boxes = await toasts(page).evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
  for (let i = 1; i < boxes.length; i += 1) expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
});

test("toasts sit in the bottom-right corner on desktop, also in right-to-left documents", async ({ page }) => {
  for (const dir of ["ltr", "rtl"]) {
    await page.evaluate((value) => (document.documentElement.dir = value), dir);
    await trigger(page, "Arabic content").click();
    const box = (await toasts(page).last().boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(viewport.width - (box.x + box.width)).toBeLessThanOrEqual(24);
    expect(viewport.height - (box.y + box.height)).toBeLessThanOrEqual(24);
    expect(box.x).toBeGreaterThan(viewport.width / 2);
    expect(await toasts(page).last().evaluate((item) => getComputedStyle(item).direction)).toBe(dir);
    await page.keyboard.press("Escape");
    await toasts(page).last().getByRole("button").click();
  }
});

test("on small screens toasts span the bottom edge", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger(page, "Success toast").click();
  const box = (await toasts(page).first().boundingBox())!;
  expect(box.x).toBeLessThanOrEqual(16);
  expect(390 - (box.x + box.width)).toBeLessThanOrEqual(16);
  expect(844 - (box.y + box.height)).toBeLessThanOrEqual(16);
});

test("the localized root supplies Arabic notification labels", async ({ page }) => {
  await page.goto("/ar/تواصل");
  await submitContactHoneypot(page);
  const list = page.getByRole("list", { name: "الإشعارات" });
  await expect(list.getByRole("button", { name: "إغلاق الإشعار: تم إرسال رسالتك" })).toBeVisible();
  expect(await list.evaluate((element) => getComputedStyle(element).direction)).toBe("rtl");
});

test("toasts track cookie banner appearance, resizing and dismissal only where they overlap", async ({ page }) => {
  await page.goto("/contact");
  const banner = page.getByRole("complementary", { name: "Cookie preferences" });
  const closeBanner = banner.getByRole("button", { name: "Close preferences" });
  const toast = toasts(page).first();
  const toaster = page.locator(".cs-toaster");
  const offset = () => toaster.evaluate((root) => Number.parseFloat(getComputedStyle(root).getPropertyValue("--cs-toast-offset")));
  const bannerTop = () => banner.evaluate((element) => element.getBoundingClientRect().top);
  const aboveBanner = async () => {
    await expect.poll(async () => {
      const box = await toast.boundingBox();
      return box ? box.y + box.height - await bannerTop() : Infinity;
    }).toBeLessThanOrEqual(0);
  };

  await submitContactHoneypot(page);
  await expect(toast).toContainText("Message sent");
  await aboveBanner();

  const noticeOffset = await offset();
  await banner.getByRole("button", { name: "Customize preferences" }).click();
  await expect.poll(offset).toBeGreaterThan(noticeOffset);
  await aboveBanner();
  await closeBanner.click();
  await expect.poll(offset).toBe(0);

  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await expect(banner).toBeVisible();
  await expect.poll(offset).toBe(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(offset).toBeGreaterThan(0);
  await aboveBanner();
  await closeBanner.click();
  await expect.poll(offset).toBe(0);
});

test("showing toasts causes no layout shift", async ({ page }) => {
  await page.evaluate(() => {
    (window as unknown as { cls: number }).cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: false });
  });
  await trigger(page, "Warning toast").click();
  await trigger(page, "Success toast").click();
  await expect(toasts(page)).toHaveCount(2);
  expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBe(0);
});

test("toasts have no axe WCAG 2.2 A/AA violations", async ({ page }) => {
  await trigger(page, "Success toast").click();
  await trigger(page, /Error toast/).click();
  await trigger(page, "Warning toast").click();
  const results = await new AxeBuilder({ page })
    .include(".cs-toaster")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("toasts still appear and close", async ({ page }) => {
    await trigger(page, "Info toast").click();
    await expect(toasts(page)).toHaveCount(1);
    await toasts(page).first().getByRole("button").click();
    await expect(toastList(page)).toHaveCount(0);
  });
});
