import { expect, type Page } from "@playwright/test";

export async function assertSemanticPage(page: Page, locale: string): Promise<string[]> {
  const mainCount = await page.locator("main").count();
  expect(mainCount, "page should have exactly one main landmark").toBe(1);
  expect(await page.locator("main main").count(), "main landmarks must not be nested").toBe(0);

  const duplicateIds = await page.locator("[id]").evaluateAll((elements) => {
    const ids = elements.map((element) => element.id);
    return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  });
  expect(duplicateIds, "HTML id values must be unique").toEqual([]);

  expect(await page.locator("h1").count(), "public content pages should have exactly one h1").toBe(1);
  expect(await page.locator("html").getAttribute("lang"), "html lang should match the sitemap locale").toBe(locale);
  expect(await page.locator("html").getAttribute("dir"), "html dir should match the page locale").toBe(locale === "ar" ? "rtl" : "ltr");

  const skipLink = page.locator('a[href="#main-content"]');
  expect(await skipLink.count(), "page should include a skip-to-content link").toBeGreaterThan(0);
  expect(await page.locator("#main-content").count(), "skip link destination should exist once").toBe(1);

  const hierarchyFindings = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((elements) => {
    const levels = elements.map((element) => Number(element.tagName.slice(1)));
    const findings: string[] = [];
    for (let index = 1; index < levels.length; index += 1) {
      if (levels[index]! > levels[index - 1]! + 1) {
        findings.push(`heading level jumps from h${levels[index - 1]} to h${levels[index]} at heading ${index + 1}`);
      }
    }
    return findings;
  });
  return hierarchyFindings;
}
