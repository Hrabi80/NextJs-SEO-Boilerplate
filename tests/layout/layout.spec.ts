import { expect, test, type Locator } from "@playwright/test";

const preview = "/design-system/layout-primitives";

function geometry(locator: Locator) {
  return locator.evaluate((root) => {
    const box = (element: Element) => {
      const { x, y, width, height, right } = element.getBoundingClientRect();
      return { x, y, width, height, right };
    };
    return { root: box(root), children: Array.from(root.children, box) };
  });
}

test("applies mobile-first defaults and axis gap precedence at the exact Tailwind breakpoints", async ({
  page,
}) => {
  await page.goto(preview);
  const flex = page.locator("#responsive-flex");
  const cases = [
    [375, "column", "flex", "flex-start", "12px", "12px"],
    [639, "column", "flex", "flex-start", "12px", "12px"],
    [640, "row", "inline-flex", "flex-start", "0px", "12px"],
    [767, "row", "inline-flex", "flex-start", "0px", "12px"],
    [768, "row", "inline-flex", "center", "0px", "24px"],
    [1023, "row", "inline-flex", "center", "0px", "24px"],
    [1024, "row", "flex", "center", "0px", "40px"],
    [1279, "row", "flex", "center", "0px", "40px"],
    [1280, "row-reverse", "flex", "center", "8px", "40px"],
  ] as const;

  for (const [width, direction, display, justify, rowGap, columnGap] of cases) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await flex.evaluate((element) => {
        const css = getComputedStyle(element);
        const justify = css.justifyContent === "flow-start" ? "flex-start" : css.justifyContent;
        return [css.flexDirection, css.display, justify, css.rowGap, css.columnGap];
      }),
      `${width}px viewport`,
    ).toEqual([direction, display, justify, rowGap, columnGap]);
  }

  const stack = page.getByRole("list", { name: "Default stack" });
  await expect(stack).toHaveCSS("flex-direction", "column");
  await expect(stack).toHaveCSS("align-items", "stretch");
  await expect(stack).toHaveCSS("gap", "16px");
  const overrides = page.locator("#styling");
  await expect(overrides).toHaveCSS("flex-direction", "row");
  await expect(overrides).toHaveCSS("align-items", "center");
  await expect(overrides).toHaveCSS("row-gap", "5px");
  await expect(overrides).toHaveCSS("column-gap", "8px");
});

test("wraps Group by default and applies gap-aware cap, intrinsic growth and responsive false", async ({
  page,
}) => {
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto(preview);
  const wrapped = await geometry(page.locator("#wrapping-group"));
  expect(wrapped.children[1].y).toBeGreaterThan(wrapped.children[0].y);
  const growing = page.locator("#growing-group");
  const { root, children } = await geometry(growing);
  for (const child of children) {
    expect(child.width).toBeCloseTo((root.width - 32) / 3, 1);
  }
  const intrinsic = await geometry(page.locator("#intrinsic-group"));
  expect(intrinsic.children[1].width).toBeGreaterThan(intrinsic.children[0].width);
  expect(intrinsic.children[1].right).toBeCloseTo(intrinsic.root.right);

  const nestedGroup = page.locator("#nested-group");
  const nested = await geometry(nestedGroup);
  for (const child of nested.children) {
    expect(child.width).toBeCloseTo((nested.root.width - 32) / 3, 1);
  }
  const inner = await geometry(nestedGroup.locator("> div").first());
  expect(inner.children[0].width).toBeCloseTo((inner.root.width - 8) / 2, 1);
  expect(inner.children[1].right).toBeCloseTo(inner.root.right, 1);

  await page.setViewportSize({ width: 768, height: 900 });
  await expect(growing.locator("span").first()).toHaveCSS("flex-grow", "0");
  await expect(growing.locator("span").first()).toHaveCSS("max-inline-size", "none");
});

test("sizes, wraps and aligns 12 and 5 tracks using column and row gaps", async ({ page }) => {
  await page.setViewportSize({ width: 639, height: 900 });
  await page.goto(preview);
  const grid = page.locator("#grid");
  await expect(grid).toHaveCSS("column-gap", "16px");
  const mobile = await geometry(grid);
  expect(mobile.children[0].width).toBeCloseTo(mobile.root.width);
  expect(mobile.children[1].y - mobile.children[0].y - mobile.children[0].height).toBeCloseTo(12);
  await page.setViewportSize({ width: 640, height: 900 });
  const { root, children } = await geometry(grid);
  expect(children[0].width).toBeCloseTo((root.width - 48) / 3, 1);
  expect(children[1].x - children[0].right).toBeCloseTo(24);
  expect(children[1].y - children[0].y).toBeCloseTo(16);
  expect(children[2].right).toBeCloseTo(root.right, 1);

  const custom = page.locator("#five-tracks");
  await expect(custom).toHaveCSS("gap", "12px");
  const five = await geometry(custom);
  expect(five.children[0].width).toBeCloseTo(((five.root.width + 12) * 2) / 5 - 12, 1);
  expect(five.children[1].right).toBeCloseTo(five.root.right, 1);
  expect(five.children[2].y).toBeGreaterThan(five.children[0].y);
  expect(five.children[2].width).toBeCloseTo(five.root.width, 1);
  await page.setViewportSize({ width: 1024, height: 900 });
  const desktop = await geometry(custom);
  expect(desktop.children[2].width).toBeLessThan(desktop.root.width / 2);
  await expect(page.locator("#growing-track")).toHaveCSS("flex-grow", "0");
});

test("handles order, logical offsets, nested grids and long or automatically sized columns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto(preview);
  const ordered = page.locator("#ordered-grid");
  const mobile = await geometry(ordered);
  expect(mobile.children[0].x).toBeGreaterThan(mobile.children[1].x);
  await expect(page.locator("#ltr-offset")).toHaveCSS("margin-inline-start", "0px");
  await page.setViewportSize({ width: 768, height: 900 });
  await expect(ordered.locator("> div")).toHaveText(["First in DOM", "Second in DOM"]);
  const desktop = await geometry(ordered);
  expect(desktop.children[0].x).toBeLessThan(desktop.children[1].x);
  expect(desktop.children[0].x - desktop.root.x).toBeCloseTo(
    desktop.root.right - desktop.children[1].right,
  );
  const ltr = await geometry(page.locator("#ltr-grid"));
  const rtl = await geometry(page.locator("#rtl-grid"));
  expect(ltr.children[0].x - ltr.root.x).toBeCloseTo((ltr.root.width + 16) / 4, 1);
  expect(rtl.root.right - rtl.children[0].right).toBeCloseTo((rtl.root.width + 16) / 4, 1);
  const nested = await geometry(page.locator("#nested-grid"));
  expect(nested.children[0].width).toBeCloseTo((nested.root.width - 16) / 2, 1);
  expect(nested.children[0].y).toBeCloseTo(nested.children[1].y);

  const auto = page.locator("#auto-grid");
  const elastic = await geometry(auto);
  expect(elastic.children[0].width).toBeLessThan(elastic.children[1].width);
  expect(elastic.children[1].right).toBeCloseTo(elastic.root.right, 1);
  await expect(page.locator("#auto-track")).toHaveCSS("flex-basis", "0px");
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.locator("#auto-track")).not.toHaveCSS("flex-basis", "0px");
  const percentage = page.locator("#percentage-grid");
  const measured = await geometry(percentage);
  expect(measured.children[1].x - measured.children[0].right).toBeCloseTo(
    measured.root.width * 0.05,
    1,
  );
  expect(measured.children[1].right).toBeCloseTo(measured.root.right, 1);
  expect(await percentage.evaluate((element) => element.scrollWidth)).toBe(measured.root.width);
  const invalid = await geometry(page.locator("#invalid-grid"));
  for (const child of invalid.children) {
    expect(child.x).toBeCloseTo(invalid.root.x);
    expect(child.width).toBeCloseTo(invalid.root.width);
  }
});

test("renders Grid.Col on the server and updates the same compound API within a client component", async ({
  page,
  request,
}) => {
  const response = await request.get(preview);
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toMatch(/<div id="first-track"/);
  expect(html).toContain('<ul id="client-grid"');

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(preview);
  const grid = page.getByRole("list", { name: "Interactive grid" });
  const initial = await geometry(grid);
  expect(initial.children[0].width).toBeLessThan(initial.root.width);
  await page.getByRole("button", { name: "Toggle column width" }).click();
  await expect(page.getByRole("link", { name: "Layout examples" })).toBeFocused();
  const updated = await geometry(grid);
  expect(updated.children[0].width).toBeCloseTo(updated.root.width);
  expect(updated.children[1].y).toBeGreaterThan(updated.children[0].y);
  expect(errors).toEqual([]);
});
