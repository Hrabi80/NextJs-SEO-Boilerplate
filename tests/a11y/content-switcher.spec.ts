import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

const preview = "/design-system#content-switcher"

test("switcher renders panel copy and real links in the initial HTML", async ({
  request,
}) => {
  const response = await request.get("/design-system")
  expect(response.ok()).toBe(true)
  const html = await response.text()
  expect(html).toMatch(/<h3[^>]*>Launch a product built to grow\.<\/h3>/)
  expect(html).toMatch(/<h3[^>]*>Give your content room to grow\.<\/h3>/)
  expect(html).toContain('href="/process"')
})

test("switcher keeps keyboard focus and selection independent", async ({
  page,
}) => {
  const errors: Error[] = []
  page.on("pageerror", (error) => errors.push(error))
  await page.goto(preview)
  const section = page.getByRole("region", {
    name: "Where would you like to take your business?",
  })
  const tablist = section.getByRole("tablist", { name: "Project goals" })
  const products = tablist.getByRole("tab", {
    name: "Launch a new software product",
  })
  const websites = tablist.getByRole("tab", { name: "Create a better website" })
  const panel = section.getByRole("tabpanel", {
    name: "Create a better website",
  })

  await expect(tablist).toHaveAttribute("aria-orientation", "vertical")
  await expect(products).toHaveAttribute("aria-selected", "true")
  await products.focus()
  await page.keyboard.press("ArrowDown")
  await expect(websites).toBeFocused()
  await expect(panel).toBeHidden()
  await page.keyboard.press("Space")
  await expect(panel).toContainText("Give your content room to grow.")
  await expect(websites).toHaveAttribute("aria-selected", "true")
  await expect(
    section.getByRole("link", { name: "See how we work" })
  ).toHaveCount(0)
  await page.keyboard.press("Tab")
  await expect(panel).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(
    panel.getByRole("link", { name: "CMS solutions" })
  ).toBeFocused()

  const results = await new AxeBuilder({ page })
    .include("#content-switcher")
    .analyze()
  expect(results.violations).toEqual([])
  await tablist
    .getByRole("tab", { name: "Put repetitive work on autopilot" })
    .click()
  await expect(section.getByRole("tabpanel")).toContainText(
    "Give your team time back."
  )
  expect(errors).toEqual([])
})

test("mobile cards honor RTL arrow direction and reach the shared panel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(preview)
  const section = page.getByRole("region", { name: "أولويات فريقك" })
  const tablist = section.getByRole("tablist")
  const tabs = tablist.getByRole("tab")

  await expect(tablist).toHaveAttribute("aria-orientation", "horizontal")
  await expect(
    section.getByRole("button", { name: "إيقاف التبديل التلقائي" })
  ).toBeHidden()
  await tabs.first().focus()
  await page.keyboard.press("ArrowLeft")
  await expect(tabs.last()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true")
  await expect(section.getByRole("tabpanel")).toContainText(
    "التقارير التي يحتاج إليها فريقك"
  )
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390)
})

test("opt-in rotation pauses on hover and focus, and restarts on request", async ({
  page,
}) => {
  await page.clock.install()
  await page.goto(preview)
  const section = page.getByRole("region", { name: "أولويات فريقك" })
  const tabs = section.getByRole("tab")
  const play = section.getByRole("button", { name: "تشغيل التبديل التلقائي" })
  const pause = section.getByRole("button", { name: "إيقاف التبديل التلقائي" })

  await expect(section.getByRole("tablist")).toHaveAttribute(
    "aria-orientation",
    "vertical"
  )
  await expect(pause).toBeVisible()
  await page.clock.runFor(6100)
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true")
  await expect(
    page.getByRole("tab", { name: "Launch a new software product" })
  ).toHaveAttribute("aria-selected", "true")
  await tabs.last().hover()
  await page.clock.runFor(6100)
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true")
  await tabs.last().focus()
  await page.mouse.move(0, 0)
  await page.clock.runFor(6100)
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true")
  await play.click()
  await page.mouse.move(0, 0)
  await page.clock.runFor(6100)
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true")
  await pause.click()
  await page.mouse.move(0, 0)
  await page.clock.runFor(6100)
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true")
  await expect(play).toBeVisible()
})
