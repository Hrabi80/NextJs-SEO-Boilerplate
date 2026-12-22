import { expect, test } from "@playwright/test";

test("skip link activates from the keyboard", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "domcontentloaded" });
  await page.keyboard.press("Tab");
  const skipLink = page.locator('a[href="#main-content"]');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});

test("desktop service navigation opens and dismisses with focus restored", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const trigger = page.getByRole("button", { name: "Services" });
  await trigger.focus();
  await page.keyboard.press("Enter");

  const menu = page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("region", { name: "Services" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: /Software engineering/ })).toBeVisible();
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("mobile navigation opens, closes, and restores focus on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const openTrigger = page.getByRole("button", { name: "Ouvrir le menu" });
  await openTrigger.click();
  const closeTrigger = page.getByRole("button", { name: "Fermer le menu" });
  await expect(closeTrigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(openTrigger).toHaveAttribute("aria-expanded", "false");
  await expect(openTrigger).toBeFocused();

  await openTrigger.click();
  await closeTrigger.click();
  await expect(openTrigger).toHaveAttribute("aria-expanded", "false");

  await openTrigger.click();
  const languageNav = page.getByRole("navigation", { name: "Langue" });
  const english = languageNav.getByRole("link", { name: "English" });
  await expect(english).toBeVisible();
  await expect(languageNav.getByRole("link", { name: "Français" })).toBeVisible();
  await expect(languageNav.getByRole("link", { name: "العربية" })).toBeVisible();
  await english.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/$/);
});

test("language switcher exposes named links and supports keyboard navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const trigger = page.getByRole("button", { name: /Language: English/ });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");

  const english = page.getByRole("link", { name: "English" });
  const french = page.getByRole("link", { name: "Français" });
  const arabic = page.getByRole("link", { name: "العربية" });
  await expect(english).toBeFocused();
  await expect(french).toBeVisible();
  await expect(arabic).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(french).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("development cookie preview can be dismissed, accepted, or rejected", async ({ page, context }) => {
  const preview = async () => {
    await context.clearCookies();
    await page.goto("/?cookiePreview=1", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    const panel = page.getByRole("complementary", { name: "Cookie preferences" });
    await expect(panel).toBeVisible();
    return panel;
  };

  const dismissed = await preview();
  await dismissed.getByRole("button", { name: "Close preferences" }).click();
  await expect(dismissed).toBeHidden();
  expect(await context.cookies()).toEqual([]);

  const accepted = await preview();
  await accepted.getByRole("button", { name: "Accept all" }).click();
  await expect(accepted).toBeHidden();
  const acceptedCookie = (await context.cookies()).find((cookie) => cookie.name === "cs_cookie_consent");
  expect(acceptedCookie, "accepting preferences should save consent").toBeDefined();
  expect(JSON.parse(decodeURIComponent(acceptedCookie!.value)).preferences).toMatchObject({ necessary: true, functional: true });

  const rejected = await preview();
  await rejected.getByRole("button", { name: "Reject all" }).click();
  await expect(rejected).toBeHidden();
  const rejectedCookie = (await context.cookies()).find((cookie) => cookie.name === "cs_cookie_consent");
  expect(rejectedCookie, "rejecting optional preferences should save the choice").toBeDefined();
  expect(JSON.parse(decodeURIComponent(rejectedCookie!.value)).preferences).toMatchObject({ necessary: true, functional: false });
});

test("cookie preferences are keyboard reachable without modal focus behavior", async ({ page }) => {
  await page.goto("/?cookiePreview=1", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const panel = page.getByRole("complementary", { name: "Cookie preferences" });
  await expect(panel).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await panel.getByRole("button", { name: "Customize preferences" }).click();
  const checkboxes = panel.getByRole("checkbox");
  await expect(checkboxes).toHaveCount(2);
  await expect(checkboxes.nth(0)).toBeDisabled();
  await expect(checkboxes.nth(1)).toBeEnabled();
  await expect(panel.getByRole("button", { name: "Save preferences" })).toBeVisible();
});

test("cookie settings can reopen saved preferences without moving focus", async ({ page }) => {
  await page.goto("/?cookiePreview=1", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const panel = page.getByRole("complementary", { name: "Cookie preferences" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Accept all" }).click();
  await expect(panel).toBeHidden();

  const settings = page.getByRole("button", { name: "Cookie settings" });
  await settings.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("checkbox")).toHaveCount(2);
  await expect(panel.getByRole("dialog")).toHaveCount(0);
  await expect(settings).toBeFocused();
});

test("CSField associates its label and announces required without native validation", async ({ page }) => {
  await page.goto("/design-system", { waitUntil: "domcontentloaded" });
  const name = page.getByRole("textbox", { name: "Name", exact: true });
  await expect(name).toHaveAttribute("id", "name");
  await expect(name).toHaveAttribute("aria-required", "true");
  await expect(name).not.toHaveAttribute("required", "");
});
