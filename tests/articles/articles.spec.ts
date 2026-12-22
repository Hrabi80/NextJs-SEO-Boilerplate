import { expect, test } from "@playwright/test";

const listings = [
  { locale: "en", path: "/articles", dir: "ltr" },
  { locale: "fr", path: "/fr/articles", dir: "ltr" },
  { locale: "ar", path: "/ar/المقالات", dir: "rtl" },
] as const;

for (const { locale, path, dir } of listings) {
  test(`${locale} article listing works with an empty catalog`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 2 })).toBeVisible();
    await expect(main.locator("article")).toHaveCount(0);
    await expect(main.locator("button[aria-pressed]")).toHaveCount(0);
  });

  test(`${locale} unknown article returns HTTP 404`, async ({ request }) => {
    const response = await request.get(`${path}/does-not-exist`, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
}

test("the sitemap retains the article listings without detail URLs", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const locations = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) =>
    decodeURIComponent(new URL(url).pathname),
  );
  for (const { path } of listings) {
    expect(locations).toContain(path);
    expect(locations.some((location) => location.startsWith(`${path}/`))).toBe(false);
  }
});

for (const { path, titleId } of [
  { path: "/", titleId: "landing-faq-title" },
  { path: "/cms-solutions", titleId: "cms-faq-title" },
  { path: "/payload-cms-nextjs", titleId: "payload-faq-title" },
]) {
  test(`${path} omits the FAQ section and structured data when there are no questions`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).not.toContain(`id="${titleId}"`);
    expect(html).not.toContain('"@type":"FAQPage"');
  });
}
