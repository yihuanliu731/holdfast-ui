import { expect, expectFocusKept, open, test } from "../../tests/helpers"

const c = "page-list"
const rows = "tbody tr"

test("shows a placeholder while it loads, then says what it is waiting for", async ({ page }) => {
  await open(page, { c, demo: "loading" })
  await expect(page.locator("[data-slot=data-view-loading]")).toBeVisible()
  await expect(page.locator("[data-slot=data-view-loading] p")).toBeVisible({ timeout: 6000 })
})

test("offers the first step when there is nothing yet", async ({ page }) => {
  await open(page, { c, demo: "empty" })
  await expect(page.getByRole("button", { name: "Create a project" })).toBeVisible()
})

test("tells nothing-matches apart from nothing-yet, and clears the search and filters", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("searchbox").fill("zzzz")
  await expect(page.locator("[data-slot=data-view-empty]")).toContainText("Nothing matches")
  await page.getByRole("button", { name: "Clear filters" }).click()
  await expect(page.locator(rows)).toHaveCount(8)
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await expectFocusKept(page)
})

test("can be retried after a failed first load", async ({ page }) => {
  await open(page, { c, demo: "failing" })
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.locator(rows)).toHaveCount(8)
  await expectFocusKept(page)
})

test("keeps the rows while refreshing and when the refresh fails", async ({ page }) => {
  await open(page, { c, demo: "stale" })
  await expect(page.locator(rows)).toHaveCount(8)
  await page.getByRole("button", { name: "Refresh" }).click()
  await expect(page.locator("[data-slot=data-view]")).toHaveAttribute("aria-busy", "true")
  await expect(page.locator(rows)).toHaveCount(8)
  await expect(page.locator("[data-slot=data-view-notice]")).toBeVisible()
  await expect(page.locator(rows)).toHaveCount(8)
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.locator("[data-slot=data-view-notice]")).toHaveCount(0)
})

test("asks before deleting, and moves the keyboard to the next row afterwards", async ({ page }) => {
  await open(page, { c })
  const menu = page.getByRole("button", { name: "Actions for Harbour site", exact: true })
  await menu.focus()
  await page.keyboard.press("Enter")
  await page.getByRole("menuitem", { name: "Delete project" }).focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("alertdialog")
  await expect(dialog).toContainText("Delete Harbour site?")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(menu).toBeFocused()
  await page.keyboard.press("Enter")
  await page.getByRole("menuitem", { name: "Delete project" }).click()
  await dialog.getByRole("button", { name: "Delete project" }).click()
  await expect(dialog).toBeHidden()
  await expect(menu).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Actions for Lighthouse app" })).toBeFocused()
})

test("keeps the question open with the reason when deleting fails", async ({ page }) => {
  await open(page, { c, demo: "deleteFails" })
  await page.getByRole("button", { name: "Actions for Harbour site", exact: true }).click()
  await page.getByRole("menuitem", { name: "Delete project" }).click()
  const dialog = page.getByRole("alertdialog")
  await dialog.getByRole("button", { name: "Delete project" }).click()
  await expect(dialog.getByRole("alert")).toContainText("did not answer")
  await dialog.getByRole("button", { name: "Try again" }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole("cell", { name: "Harbour site", exact: true })).toHaveCount(0)
})

test("turns pages", async ({ page }) => {
  await open(page, { c })
  const first = await page.locator(rows).first().innerText()
  await page.getByRole("button", { name: "Next" }).click()
  await expect(page.locator(rows).first()).not.toHaveText(first, { useInnerText: true })
})

test("shows cards instead of a table on a phone, with the same menu", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  await expect(page.getByRole("button", { name: "Actions for Harbour site", exact: true })).toBeVisible()
  await expect(page.getByRole("table")).toHaveCount(0)
  await expect(page.locator("[data-slot=page-list] li").filter({ hasText: "Harbour site" })).toContainText("Owner")
})
