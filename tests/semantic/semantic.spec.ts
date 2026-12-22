import { expect, test } from "@playwright/test";
import { assertSemanticPage } from "./assertions";
import { discoverSitemapTargets } from "./sitemap";

test("published public pages retain required semantic structure", async ({ page, request, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL is missing; set SEMANTIC_BASE_URL.");
  const targets = await discoverSitemapTargets(request, baseURL);
  expect(targets.length, "at least one published sitemap target should be selected").toBeGreaterThan(0);

  for (const target of targets) {
    await test.step(target.path, async () => {
      const response = await page.goto(target.path, { waitUntil: "domcontentloaded" });
      expect(response, `page did not return a response for ${target.path}`).not.toBeNull();
      expect(response!.status(), `page failed to load: ${target.path}`).toBeLessThan(400);

      const findings = await assertSemanticPage(page, target.locale);
      if (findings.length > 0) {
        console.info(`Advisory heading hierarchy findings for ${target.path}: ${findings.join("; ")}`);
      }
    });
  }
});

test.describe("prerendered page content", () => {
  test.use({ javaScriptEnabled: false });

  test("published pages show their main heading on the initial load", async ({ page, request, baseURL }) => {
    if (!baseURL) throw new Error("Playwright baseURL is missing; set SEMANTIC_BASE_URL.");
    const targets = await discoverSitemapTargets(request, baseURL);
    expect(targets.length).toBeGreaterThan(0);

    for (const target of targets) {
      await test.step(target.path, async () => {
        await page.goto(target.path, { waitUntil: "domcontentloaded" });
        // A route spinner can hide prerendered content until React runs its replacement script.
        await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      });
    }
  });
});
