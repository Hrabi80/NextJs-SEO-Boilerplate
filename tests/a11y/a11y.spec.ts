import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { discoverSitemapTargets } from "../semantic/sitemap";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("published public pages have no axe WCAG 2.2 A/AA violations", async ({ page, request, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL is missing; set SEMANTIC_BASE_URL.");
  const targets = await discoverSitemapTargets(request, baseURL);
  expect(targets.length, "at least one published sitemap target should be selected").toBeGreaterThan(0);
  /* One test scans every sitemap page; scale the time limit with the number of pages. */
  test.setTimeout(Math.max(30_000, targets.length * 3_000));

  for (const target of targets) {
    await test.step(target.path, async () => {
      let response;
      try {
        response = await page.goto(target.path, { waitUntil: "domcontentloaded" });
      } catch (error) {
        expect.soft(error, `page failed to load before accessibility scan: ${target.path}`).toBeUndefined();
        return;
      }
      expect.soft(response?.status(), `page failed to load before accessibility scan: ${target.path}`).toBeLessThan(400);
      if (!response || response.status() >= 400) return;

      const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      const diagnostic = results.violations
        .map((violation) => {
          const elements = violation.nodes
            .map((node) => `  ${node.target.join(", ")} — ${node.failureSummary ?? node.any.map((check) => check.message).join("; ")}`)
            .join("\n");
          return `${violation.id} (${violation.impact ?? "unknown impact"}): ${violation.help}\n${elements}\nCorrection guidance: ${violation.helpUrl}`;
        })
        .join("\n\n");
      expect.soft(results.violations, `Axe WCAG 2.2 A/AA violations on ${target.path}\n${diagnostic}`).toHaveLength(0);
    });
  }
});

test("development cookie preference preview has accessible controls", async ({ page }) => {
  await page.goto("/?cookiePreview=1", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  const panel = page.getByRole("complementary", { name: "Cookie preferences" });
  await expect(panel).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  const violations = results.violations.map((violation) => `${violation.id} (${violation.impact}): ${violation.help} — ${violation.nodes.map((node) => node.target.join(", ")).join("; ")}`).join("\n");
  expect(results.violations, `Axe WCAG 2.2 A/AA violations on /?cookiePreview=1\n${violations}`).toHaveLength(0);
});
