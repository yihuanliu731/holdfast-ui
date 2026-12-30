const e=`import type { Page } from "@playwright/test"
import { expect, expectFocusKept, hammer, open, test } from "../../tests/helpers"

const c = "page-dashboard"
const tile = (page: Page, i: number) => page.locator("[data-slot=stat-tile]").nth(i)
const chart = (page: Page) => page.getByRole("region", { name: /^Revenue/ })
const table = (page: Page) => page.getByRole("region", { name: /^Orders/ })
const money = (text: string | null) => Number(/\\$([\\d,]+)/.exec(text ?? "")![1]!.replace(/,/g, ""))
const ready = async (page: Page) => { await expect(page.getByRole("grid")).toBeVisible(); await expect(page.locator("[data-slot=trend-chart]")).toBeVisible() }
/** The numbers are drawn digit by digit; the readable one stands beside them. */
const total = async (page: Page) => money(await chart(page).locator("h2 + p .sr-only").first().textContent())

test("the chart, the split and the table add up to the same amount", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const sum = await total(page)
  expect(sum).toBeGreaterThan(1000)
  await expect(table(page)).toContainText(\`$\${sum.toLocaleString("en-US")} paid\`)
  await expect(page.getByRole("region", { name: "Where it comes from" }).locator("p .sr-only")).toHaveText(\`$\${sum.toLocaleString("en-US")}\`)
  await expect(page.locator("[data-slot=page-header]")).toContainText(\`$\${sum.toLocaleString("en-US")} came in\`)
})

test("another time changes the numbers, the chart, the split and the table together", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const week = await total(page)
  await page.getByRole("button", { name: /^Time shown/ }).focus()
  await page.keyboard.press("Enter")
  await page.getByRole("button", { name: "Last 30 days" }).click()
  await page.keyboard.press("Escape")
  await expect.poll(() => total(page)).toBeGreaterThan(week * 3)
  const month = await total(page)
  await expect(table(page)).toContainText(\`$\${month.toLocaleString("en-US")} paid\`)
  await expect(page.getByRole("region", { name: "Where it comes from" }).locator("p .sr-only")).toHaveText(\`$\${month.toLocaleString("en-US")}\`)
  await expect(tile(page, 0).locator("input")).toHaveAttribute("max", "29")
})

test("pointing at a day in one number makes all of them read that day", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  await tile(page, 0).locator("input").focus()
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowLeft")
  for (let i = 0; i < 4; i++) await expect(tile(page, i).locator("input")).toHaveAttribute("aria-valuetext", /^Dec 26/)
})

test("marking a few days adds them up and narrows the table to them, by keyboard too", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const week = await total(page)
  await page.getByRole("slider", { name: "Revenue, point by point" }).focus()
  await page.keyboard.press("Shift+ArrowLeft")
  await page.keyboard.press("Shift+ArrowLeft")
  await expect(chart(page).getByRole("heading")).toContainText("Dec 26 to Dec 28")
  const days = await total(page)
  expect(days).toBeLessThan(week)
  await expect(page.getByRole("region", { name: "Orders, Dec 26 to Dec 28" })).toContainText(\`$\${days.toLocaleString("en-US")} paid\`)
  await page.keyboard.press("Escape")
  await expect.poll(() => total(page)).toBe(week)
})

test("a task is done in its place, counts in the numbers, and hands the keyboard to the next", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const tasks = page.getByRole("region", { name: "Needs you" }), before = await total(page)
  const first = tasks.getByRole("listitem").first(), amount = money(await first.textContent())
  await first.getByRole("button").focus()
  await page.keyboard.press("Enter")
  await expect.poll(() => total(page)).toBe(before + amount)
  await expect(tasks.getByRole("listitem").first()).toContainText("Reef app")
  await expect(tasks.getByRole("listitem").first().getByRole("button")).toBeFocused()
})

test("pressing a task again and again does it once", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const tasks = page.getByRole("region", { name: "Needs you" }), before = await total(page)
  const first = tasks.getByRole("listitem").first(), amount = money(await first.textContent())
  await hammer(page, first.getByRole("button"))
  await expect.poll(() => total(page)).toBe(before + amount)
  await expect(tasks.locator("[data-flow]:not([inert])")).toHaveCount(5)
})

test("a task that fails stays, says why, and can be tried again", async ({ page }) => {
  await open(page, { c, demo: "taskFails", width: 1440, height: 1200 })
  await ready(page)
  const first = page.getByRole("region", { name: "Needs you" }).getByRole("listitem").first()
  await first.getByRole("button").click()
  await expect(first).toContainText("The bank did not answer.")
  await first.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("region", { name: "Needs you" }).getByRole("listitem").first()).toContainText("Reef app")
})

test("one part that fails leaves the others alone, and is retried on its own", async ({ page }) => {
  await open(page, { c, demo: "partial", width: 1440, height: 1200 })
  await expect(table(page)).toContainText("The rows did not load.")
  await expect(page.locator("[data-slot=trend-chart]")).toBeVisible()
  await expect(page.getByRole("region", { name: "Needs you" }).getByRole("listitem").first()).toBeVisible()
  await table(page).getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("grid")).toBeVisible()
  await expectFocusKept(page)
})

test("a new account sees the same page with its first steps", async ({ page }) => {
  await open(page, { c, demo: "empty", width: 1440, height: 1200 })
  await expect(page.getByRole("region", { name: "Needs you" })).toContainText("Connect payments")
  await expect(chart(page)).toContainText("Your revenue will be drawn here")
})

test("on a phone what needs you comes right after the numbers", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  await ready(page)
  const y = async (target: import("@playwright/test").Locator) => (await target.boundingBox())!.y
  const [row, tasks, line, orders] = [await y(page.locator("[data-slot=stat-row]")), await y(page.getByRole("region", { name: "Needs you" })), await y(chart(page)), await y(table(page))]
  expect(row).toBeLessThan(tasks)
  expect(tasks).toBeLessThan(line)
  expect(line).toBeLessThan(orders)
})

test("what is done to a row in the table counts at once in every number", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1400 })
  await ready(page)
  const before = await total(page)
  await page.getByRole("radio", { name: /Failed 4/ }).locator("xpath=..").click()
  const row = page.getByRole("grid").locator("tbody tr[data-key]").first(), amount = money(await row.textContent())
  await row.hover()
  await row.getByRole("button", { name: /^Charge again/ }).click()
  await expect.poll(() => total(page)).toBe(before + amount)
  await expect(page.getByRole("grid").locator("tbody tr[data-key]")).toHaveCount(3)
})

test("finds an order by its customer, and a customer's share narrows the table down", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1400 })
  await ready(page)
  const rows = page.getByRole("grid").locator("tbody tr[data-key]")
  await page.getByRole("button", { name: /^Tide Coffee/ }).click()
  await expect(rows.first()).toContainText("Tide Coffee")
  await expect(table(page)).toContainText("$2,378 paid")
  await page.getByRole("button", { name: /^Only Tide Coffee/ }).click()
  await page.getByRole("searchbox", { name: "Search orders" }).or(page.getByRole("combobox", { name: "Search orders" })).first().fill("reef")
  await expect(rows.first()).toContainText("Reef Ceramics")
})

test("says by how much it changed once, not two ways", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  const share = async () => (await chart(page).locator("[data-slot=badge]").first().textContent())!.match(/[\\d.]+%/)![0]
  await expect(page.locator("[data-slot=page-header]")).toContainText(\`\${await share()} more\`)
  const before = await total(page)
  await page.getByRole("region", { name: "Needs you" }).getByRole("listitem").first().getByRole("button").click()
  await expect.poll(() => total(page)).toBeGreaterThan(before)
  await expect(page.locator("[data-slot=page-header]")).toContainText(\`\${await share()} more\`)
})

test("leads to the page where a task is done", async ({ page }) => {
  await open(page, { c, width: 1440, height: 1200 })
  await ready(page)
  await page.getByRole("region", { name: "Needs you" }).getByRole("button", { name: "Look at it" }).or(page.getByRole("link", { name: "Look at it" })).first().click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Runs")
})
`;export{e as default};
