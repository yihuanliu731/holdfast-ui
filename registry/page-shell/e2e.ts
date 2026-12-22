import { expect, open, test } from "../../tests/helpers"

const menu = { name: "Menu", exact: true }

test("marks the page you are on, also from a page under it", async ({ page }) => {
  await open(page, { c: "page-shell", demo: "deep" })
  await expect(page.locator("[aria-current=page]")).toHaveText("Projects")
  await page.getByRole("link", { name: "Runs" }).click()
  await expect(page.locator("[aria-current=page]")).toHaveText("Runs")
})

test("lets the keyboard skip the navigation", async ({ page, browserName }) => {
  await open(page, { c: "page-shell" })
  // WebKit only tabs to links with Option held, as Safari does.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press("Enter")
  await expect(page.locator("main[id]")).toBeFocused()
})

test("gives forms, details and lists their own width", async ({ page }) => {
  for (const [demo, width] of [["form", 672], ["normal", 896], ["list", 1152]] as const) {
    await open(page, { c: "page-shell", demo, width: 1600, height: 900 })
    expect((await page.locator("[data-slot=page-content]").boundingBox())!.width).toBe(width)
  }
})

test("turns the sidebar into a drawer on a phone, and gives focus back when it closes", async ({ page }) => {
  await open(page, { c: "page-shell", width: 390, height: 844 })
  const link = page.getByRole("link", { name: "Runs" })
  await expect(link).toBeHidden()
  const button = page.getByRole("button", menu)
  await button.focus()
  await page.keyboard.press("Enter")
  await expect(link).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(link).toBeHidden()
  await expect(button).toBeFocused()
})

test("closes the drawer once a page is picked, or with its own close button", async ({ page }) => {
  await open(page, { c: "page-shell", width: 390, height: 844 })
  await page.getByRole("button", menu).click()
  await page.getByRole("link", { name: "Runs" }).click()
  await expect(page.getByRole("link", { name: "Runs" })).toBeHidden()
  await page.getByRole("button", menu).click()
  await expect(page.locator("[aria-current=page]")).toHaveText("Runs")
  await page.getByRole("button", { name: "Close menu" }).click()
  await expect(page.getByRole("link", { name: "Runs" })).toBeHidden()
})
