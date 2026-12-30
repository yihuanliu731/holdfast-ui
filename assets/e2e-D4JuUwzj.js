const e=`import type { Page } from "@playwright/test"
import { expect, open, settled, test } from "../../tests/helpers"

/** The page that is marked in the sidebar. The breadcrumb names it as well. */
const here = (page: Page) => page.getByRole("navigation", { name: "Main" }).locator("[aria-current=page]")
const menu = { name: "Menu", exact: true }

test("marks the page you are on, also from a page under it", async ({ page }) => {
  await open(page, { c: "page-shell", demo: "deep" })
  await expect(here(page)).toHaveText("Projects")
  await page.getByRole("link", { name: "Runs" }).click()
  await expect(here(page)).toHaveText("Runs")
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
  for (const [demo, width] of [["form", 672], ["detail", 896], ["list", 1152], ["normal", 1280], ["full", 1280]] as const) {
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
  await expect(here(page)).toHaveText("Runs")
  await page.getByRole("button", { name: "Close menu" }).click()
  await expect(page.getByRole("link", { name: "Runs" })).toBeHidden()
})

test("closes to a column of icons that still have their names", async ({ page }) => {
  await open(page, { c: "page-shell", width: 1280, height: 800 })
  const sidebar = page.locator("[data-slot=sidebar-container]")
  expect((await sidebar.boundingBox())!.width).toBe(256)
  await page.getByRole("button", menu).click()
  await expect.poll(async () => (await sidebar.boundingBox())!.width).toBe(48)
  await settled(page)
  const runs = page.getByRole("link", { name: "Runs" })
  await expect(runs).toBeInViewport()
  await runs.click()
  await expect(here(page)).toHaveText("Runs")
})

test("still closes all the way where nothing else was asked for", async ({ page }) => {
  await open(page, { c: "page-shell", demo: "plain", width: 1280, height: 800 })
  await page.getByRole("button", menu).click()
  await expect(page.getByRole("link", { name: "Runs" })).not.toBeInViewport()
})

test("switches the workspace by keyboard, and gives focus back", async ({ page }) => {
  await open(page, { c: "page-shell", width: 1280, height: 800 })
  const row = page.locator("[data-shell-row]").first()
  await row.focus()
  await page.keyboard.press("Enter")
  await page.getByRole("menuitem", { name: /Harbour Studio/ }).focus()
  await page.keyboard.press("Enter")
  await expect(row).toContainText("Harbour Studio")
  await expect(row).toBeFocused()
})

test("finds a page with the search at the top of the sidebar", async ({ page }) => {
  await open(page, { c: "page-shell", width: 1280, height: 800 })
  await page.getByRole("button", { name: "Search" }).click()
  await page.keyboard.type("setti")
  await page.keyboard.press("Enter")
  await expect(here(page)).toHaveText("Settings")
})

test("says how a pinned thing is doing in words, not only by colour", async ({ page }) => {
  await open(page, { c: "page-shell", width: 1280, height: 800 })
  await expect(page.getByRole("link", { name: /Reef app/ })).toContainText("Failed")
  await expect(page.getByRole("link", { name: /Harbour site/ }).first()).toContainText("Live")
})

test("every page of the example leads somewhere, and says so where it does not", async ({ page }) => {
  await open(page, { c: "page-shell", width: 1280, height: 800 })
  const title = page.getByRole("heading", { level: 1 })
  await page.getByRole("link", { name: /Reef app/ }).click()
  await expect(title).toContainText("Reef app")
  await expect(title).toContainText("Failed")
  for (const [link, name] of [["Overview", "Overview"], ["Projects", "Projects"], ["Runs", "Runs"], ["Settings", "Settings"]] as const) {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: link, exact: true }).click()
    await expect(title).toHaveText(name)
  }
  await page.getByRole("link", { name: "Customers" }).click()
  await expect(page.getByText("This is not connected in the example").first()).toBeVisible()
  await expect(title).toHaveText("Settings")
})
`;export{e as default};
