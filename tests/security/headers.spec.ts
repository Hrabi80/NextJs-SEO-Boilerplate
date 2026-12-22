import { expect, test } from "@playwright/test";
import { discoverSitemapTargets } from "../semantic/sitemap";

const requiredHeaders = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "cross-origin-opener-policy": "same-origin",
} as const;

const requiredCspDirectives = [
  "default-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

test("published pages send the security baseline without CSP violations", async ({ page, request, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL is missing; set SEMANTIC_BASE_URL.");
  const targets = await discoverSitemapTargets(request, baseURL);
  expect(targets.length).toBeGreaterThan(0);
  /* One test scans every sitemap page; scale the time limit with the number of pages. */
  test.setTimeout(Math.max(30_000, targets.length * 3_000));

  const violations: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && message.text().includes("Content Security Policy")) violations.push(message.text());
  });

  for (const target of targets) {
    await test.step(target.path, async () => {
      violations.length = 0;
      const response = await page.goto(target.path, { waitUntil: "load" });
      expect(response, `no response for ${target.path}`).not.toBeNull();
      const headers = response!.headers();

      for (const [name, value] of Object.entries(requiredHeaders)) {
        expect(headers[name], `${name} on ${target.path}`).toBe(value);
      }
      expect(headers["permissions-policy"], `permissions-policy on ${target.path}`).toContain("camera=()");
      expect(headers["strict-transport-security"], `HSTS on ${target.path}`).toMatch(/max-age=\d+/);
      expect(headers["x-powered-by"], `x-powered-by on ${target.path}`).toBeUndefined();
      for (const directive of requiredCspDirectives) {
        expect(headers["content-security-policy"], `CSP on ${target.path}`).toContain(directive);
      }

      /* New-tab links must not hand the opener window to the destination. */
      const unsafeBlankLinks = await page.locator('a[target="_blank"]').evaluateAll((links) =>
        links.filter((link) => !/\bnoopener\b|\bnoreferrer\b/.test(link.getAttribute("rel") ?? "")).map((link) => link.getAttribute("href")),
      );
      expect(unsafeBlankLinks, `target=_blank links without rel=noopener on ${target.path}`).toEqual([]);

      await page.waitForTimeout(250);
      expect(violations, `CSP violations on ${target.path}`).toEqual([]);
    });
  }
});
