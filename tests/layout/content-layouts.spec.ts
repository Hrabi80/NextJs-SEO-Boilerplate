import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const preview = "/design-system#content-media"

test("media and copy change visual order at the split breakpoint", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(preview)
  const section = page.locator("#content-media")
  const media = section.getByRole("img")
  const heading = section.getByRole("heading", { level: 2 })

  await expect(heading).toBeVisible()
  expect((await media.boundingBox())!.y).toBeGreaterThan(
    (await heading.boundingBox())!.y
  )
  await page.setViewportSize({ width: 1180, height: 844 })
  expect((await media.boundingBox())!.x).toBeLessThan(
    (await heading.boundingBox())!.x
  )
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"))
  expect((await media.boundingBox())!.x).toBeGreaterThan(
    (await heading.boundingBox())!.x
  )
})

test("sticky pane stays at its offset and remains scrollable in a short viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1180, height: 800 })
  await page.goto("/design-system#sticky-content")
  const section = page.locator("#sticky-content")
  const pane = section.getByRole("region", {
    name: "Delivery process overview",
  })

  await expect(pane).toHaveCSS("position", "sticky")
  await section.evaluate((element) =>
    window.scrollBy(0, element.getBoundingClientRect().top + 64)
  )
  await expect
    .poll(async () => Math.round((await pane.boundingBox())!.y))
    .toBe(24)
  await page.setViewportSize({ width: 1180, height: 180 })
  await expect
    .poll(() =>
      pane.evaluate((element) => element.scrollHeight - element.clientHeight)
    )
    .toBeGreaterThan(0)
  await pane.focus()
  await page.keyboard.press("End")
  await expect
    .poll(() => pane.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(pane).toHaveCSS("position", "static")
})

test("bento mode places responsive row spans and mirrors DOM order in RTL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/design-system#bento-grid")
  const grid = page.locator("#bento-grid .cs-layout-tracks")
  const cards = grid.locator(":scope > div")
  const feature = cards.first()
  const sibling = cards.nth(1)

  await expect(grid).toHaveCSS("display", "grid")
  await expect(feature).toHaveCSS("grid-row-end", "span 1")
  expect((await sibling.boundingBox())!.y).toBeGreaterThan(
    (await feature.boundingBox())!.y
  )
  await page.setViewportSize({ width: 1180, height: 844 })
  await expect(feature).toHaveCSS("grid-row-end", "span 2")
  await expect(feature).toHaveCSS("grid-column-end", "span 2")
  expect((await feature.boundingBox())!.height).toBeGreaterThan(
    (await sibling.boundingBox())!.height
  )
  expect((await feature.boundingBox())!.x).toBeLessThan(
    (await sibling.boundingBox())!.x
  )
  await grid.evaluate((element) => element.setAttribute("dir", "rtl"))
  expect((await feature.boundingBox())!.x).toBeGreaterThan(
    (await sibling.boundingBox())!.x
  )
  await expect(feature.getByRole("heading")).toHaveText("Plan the whole trip")
})

test.describe("server-rendered timeline", () => {
  test.use({ javaScriptEnabled: false })

  test("preserves ordered content and switches orientation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/design-system#content-timeline")
    const list = page.locator("#content-timeline ol")
    await expect(list).toHaveCSS("flex-direction", "column")
    await expect(list.getByRole("heading")).toHaveText([
      "Discovery",
      "Build",
      "Rollout",
    ])
    await page.setViewportSize({ width: 820, height: 844 })
    await expect(list).toHaveCSS("flex-direction", "row")
  })
})

test("content composition previews pass the scoped axe check", async ({
  page,
}) => {
  await page.goto(preview)
  const results = await new AxeBuilder({ page })
    .include("#content-media")
    .include("#sticky-content")
    .include("#bento-grid")
    .include("#content-timeline")
    .analyze()
  expect(results.violations).toEqual([])
})
