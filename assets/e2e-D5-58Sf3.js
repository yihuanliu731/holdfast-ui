const e=`import { expect, expectFocusKept, open, test } from "../../tests/helpers"

const c = "page-list"
const rows = "tbody tr[data-key], tbody tr:not([data-key]):has(td[data-slot])"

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
  await expect(page.locator(rows)).toHaveCount(10)
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await expectFocusKept(page)
})

test("can be retried after a failed first load", async ({ page }) => {
  await open(page, { c, demo: "failing" })
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.locator(rows)).toHaveCount(10)
  await expectFocusKept(page)
})

test("keeps the rows while refreshing and when the refresh fails", async ({ page }) => {
  await open(page, { c, demo: "stale" })
  await expect(page.locator(rows)).toHaveCount(10)
  await page.getByRole("button", { name: "Refresh" }).click()
  await expect(page.locator("[data-slot=data-view]")).toHaveAttribute("aria-busy", "true")
  await expect(page.locator(rows)).toHaveCount(10)
  await expect(page.locator("[data-slot=data-view-notice]")).toBeVisible()
  await expect(page.locator(rows)).toHaveCount(10)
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
  await expect(page.getByRole("gridcell", { name: "Harbour site", exact: true })).toHaveCount(0)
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
  await expect(page.locator("[data-slot=page-list] li").filter({ hasText: "Harbour site" })).toContainText("State")
})

const name = (page: import("@playwright/test").Page, text: string) => page.locator("tbody").getByRole("button", { name: text, exact: true })
const detail = "[data-slot=page-list-detail]"

test("opens a row beside the list, and the arrow keys go on to the next", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const cell = (text: string) => page.getByRole("gridcell", { name: text, exact: true })
  await cell("Harbour site").focus()
  await page.keyboard.press("Enter")
  await expect(page.locator(detail)).toHaveAttribute("aria-label", "Harbour site")
  await expect(page.locator(rows)).toHaveCount(10)
  await page.keyboard.press("ArrowDown")
  await expect(page.locator(detail)).toHaveAttribute("aria-label", "Lighthouse app")
  await expect(cell("Lighthouse app")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.locator(detail)).toHaveCount(0)
  await expect(cell("Lighthouse app")).toBeFocused()
})

test("opens a row from anywhere on it with the mouse, but not from its box or its menu", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const row = page.locator(rows).nth(1)
  await row.getByRole("checkbox").click()
  await expect(page.locator(detail)).toHaveCount(0)
  await row.getByText("6,958").click()
  await expect(page.locator(detail)).toHaveAttribute("aria-label", "Lighthouse app")
})

test("lays the row over the list where there is no room beside it, and still steps through", async ({ page }) => {
  await open(page, { c, width: 1000, height: 800 })
  await name(page, "Harbour site").click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText("harbour.example")
  await dialog.getByRole("button", { name: "Next row" }).click()
  await expect(dialog).toContainText("lighthouse.example")
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expectFocusKept(page)
})

test("shows what needs somebody with one press, and how many there are", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await expect(page.locator(rows)).toHaveCount(10)
  await page.getByText("Needs you", { exact: true }).click()
  await expect(page.locator(rows)).toHaveCount(5)
  await expect(page.getByRole("radio", { name: /Needs you/ })).toBeChecked()
})

test("does one thing to several rows, and asks before they are deleted", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await page.getByRole("checkbox", { name: "Select Harbour site" }).click()
  await page.getByRole("checkbox", { name: "Select Reef app" }).click()
  const bar = page.locator("[data-slot=selection-bar]")
  await expect(bar).toContainText("2 selected")
  await bar.getByRole("button", { name: "Delete" }).click()
  await expect(bar).toContainText("Delete 2 with their pages?")
  await bar.getByRole("button", { name: "Delete" }).click()
  await expect(page.getByRole("gridcell", { name: "Harbour site", exact: true })).toHaveCount(0)
  await expect(page.getByRole("radio", { name: /All/ }).locator("xpath=..")).toContainText("21")
})

test("asks whether all pages are meant once the whole page is ticked", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await page.getByRole("checkbox", { name: "Select all rows" }).click()
  const bar = page.locator("[data-slot=selection-bar]")
  await expect(bar).toContainText("23")
  await bar.getByRole("button", { name: "All 23" }).click()
  await bar.getByRole("button", { name: "Delete" }).click()
  await expect(bar).toContainText("Delete 23 with their pages?")
})

test("sorts all pages by a heading, not only the rows in sight", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await page.getByRole("columnheader", { name: "Visits" }).getByRole("button").click()
  await page.getByRole("columnheader", { name: "Visits" }).getByRole("button").click()
  await expect(page.getByRole("columnheader", { name: "Visits" })).toHaveAttribute("aria-sort", "descending")
  await expect(page.locator(rows).first()).toContainText("8,743")
})

test("leaves the table as it was where nothing new was asked for", async ({ page }) => {
  await open(page, { c, demo: "plain", width: 1280, height: 800 })
  await expect(page.getByRole("table")).toBeVisible()
  await expect(page.getByRole("grid")).toHaveCount(0)
  await expect(page.getByRole("checkbox")).toHaveCount(0)
  // One thing to do: it stands in the row, and no menu is in the way.
  await expect(page.getByRole("button", { name: "Rename: Harbour site", exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: /^Actions for/ })).toHaveCount(0)
})

test("on a phone, the whole page is ticked with one press, and let go with another", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  const all = page.getByRole("checkbox", { name: /^Select the \\d+ on this page$/ })
  await all.click()
  await expect(all).toBeChecked()
  await expect(page.getByRole("checkbox", { name: "Select Harbour site", exact: true })).toBeChecked()
  await page.getByRole("checkbox", { name: "Select Harbour site", exact: true }).click()
  await expect(all).toHaveAttribute("aria-checked", "mixed")
  await all.click()
  await all.click()
  await expect(page.getByRole("checkbox", { name: "Select Harbour site", exact: true })).not.toBeChecked()
})

test("leads on to a new project, and to the one that was opened", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await page.getByRole("button", { name: "New project" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("New project")
  await open(page, { c, width: 1440, height: 900 })
  await name(page, "Ferry site").click()
  await page.getByRole("button", { name: "Open the project" }).click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ferry site")
})
`;export{e as default};
