const e=`import { expect, expectFocusKept, open, test } from "../../tests/helpers"

const c = "page-console"
const timeline = "[data-slot=run-timeline]"

test("shows the run of the task you pick", async ({ page }) => {
  await open(page, { c })
  const task = page.getByRole("button", { name: /Fix the flaky tests/ })
  await task.focus()
  await page.keyboard.press("Enter")
  await expect(task).toHaveAttribute("aria-current", "true")
  await expect(page.locator(timeline)).toContainText("Replace the fixed waits")
  await expect(page.locator("[data-slot=plan-review]")).toHaveCount(0)
})

test("once approved, the task, its row, what waits for you and the number in the sidebar all say so", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const sidebar = page.getByRole("navigation", { name: "Main" }).getByRole("listitem").filter({ hasText: "Runs" }), mine = page.getByRole("region", { name: "Waiting for you" }).first()
  await expect(sidebar).toContainText("2")
  await expect(mine.getByRole("listitem")).toHaveCount(2)
  await page.getByRole("button", { name: "Approve once" }).and(page.locator(":not([aria-disabled=true])")).click()
  await expect(page.locator("[data-slot=approval-record]")).toBeVisible()
  await expect(mine.getByRole("listitem")).toHaveCount(1)
  await expect(sidebar).toContainText("1")
  await expect(page.getByRole("heading", { name: "Ship the new checkout" }).locator("xpath=..")).toContainText("Running")
  await expect(page.getByRole("button", { name: /Ship the new checkout/ })).toContainText("Done", { timeout: 6000 })
  await expect(page.getByTestId("answers")).toHaveText("migrate:once")
})

test("shows a request only with its own task, says which one that is, and does not ask twice", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const card = page.locator("[data-slot=approval-card]")
  await expect(card).toContainText("Ship the new checkout")
  await page.getByRole("button", { name: /Write the release notes/ }).click()
  await expect(card).toHaveCount(0)
  await page.getByRole("button", { name: /Ship the new checkout/ }).click()
  await page.getByRole("button", { name: "Approve once" }).and(page.locator(":not([aria-disabled=true])")).click()
  await expect(page.locator("[data-slot=approval-record]")).toBeVisible()
  await page.getByRole("button", { name: /Write the release notes/ }).click()
  await page.getByRole("button", { name: /Ship the new checkout/ }).click()
  await expect(card).toHaveCount(0)
  await expect(page.locator(timeline)).toContainText("Switch traffic over")
})

test("keeps plan decisions while you look elsewhere, and runs what was approved", async ({ page }) => {
  await open(page, { c })
  const plan = page.locator("[data-slot=plan-review]")
  await page.getByRole("button", { name: /Shrink the product images/ }).click()
  await plan.getByRole("button", { name: "Approve all" }).click()
  await page.getByRole("button", { name: /Fix the flaky tests/ }).click()
  await page.getByRole("button", { name: /Shrink the product images/ }).click()
  await plan.getByRole("button", { name: "Run", exact: true }).click()
  await expect(plan).toHaveAttribute("data-phase", "done", { timeout: 6000 })
  await expect(page.getByRole("button", { name: /Shrink the product images/ })).toContainText("Done")
})

test("can be retried when the tasks do not load", async ({ page }) => {
  await open(page, { c, demo: "failing" })
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("button", { name: /Ship the new checkout/ })).toBeVisible()
  await expectFocusKept(page)
})

test("is one column on a phone, with what needs you first", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  await expect(page.locator(timeline)).toBeVisible()
  const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!
  const approval = await box("[data-slot=approval-card]")
  const tasks = await box("[data-slot=console-tasks]")
  const run = await box(timeline)
  expect(tasks.y).toBeGreaterThanOrEqual(approval.y + approval.height)
  expect(run.y).toBeGreaterThanOrEqual(tasks.y + tasks.height)
  expect(Math.abs(run.x - approval.x)).toBeLessThan(1)
})

test("fills the window with three columns that scroll on their own", async ({ page }) => {
  await open(page, { c, width: 1440, height: 700 })
  await expect(page.locator(timeline)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(700)
  const x = async (selector: string) => (await page.locator(selector).first().boundingBox())!.x
  const [tasks, run, approval] = [await x("[data-slot=console-tasks]"), await x(timeline), await x("[data-slot=approval-card]")]
  expect(tasks).toBeLessThan(run)
  expect(run).toBeLessThan(approval)
  await expect(page.getByRole("textbox", { name: "Message to the agent" })).toBeInViewport()
})

test("puts what waits for you first, and lets you answer it by keyboard", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  await expect(page.locator("[data-slot=console-tasks] section").first()).toContainText("Waiting for you")
  await page.getByRole("button", { name: /Translate the help centre/ }).focus()
  await page.keyboard.press("Enter")
  const card = page.locator("[data-slot=question-card]")
  await card.getByRole("radio", { name: /Du/ }).or(card.getByRole("button", { name: /Du/ })).first().focus()
  await page.keyboard.press("1")
  await expect(card.getByText("How should readers be addressed?")).toHaveCount(0)
})

test("shows what you wrote and the answer to it, down to its last word", async ({ page }) => {
  await open(page, { c, width: 1440, height: 700 })
  const box = page.getByRole("textbox", { name: "Message to the agent" })
  await box.fill("Also send me the numbers")
  await page.keyboard.press("Enter")
  // Not the one that is still leaving the box.
  await expect(page.getByRole("paragraph").filter({ hasText: "Also send me the numbers" })).toBeInViewport()
  await expect(page.getByText(/before it goes online\\./).first()).toBeInViewport({ timeout: 8000 })
  await page.getByRole("button", { name: /Fix the flaky tests/ }).click()
  await expect(page.getByText("Also send me the numbers")).toHaveCount(0)
})

test("is still the one page it was where nothing else was asked for", async ({ page }) => {
  await open(page, { c, demo: "page", width: 1280, height: 900 })
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Runs")
  const approval = (await page.locator("[data-slot=approval-card]").boundingBox())!, tasks = (await page.locator("[data-slot=console-tasks]").boundingBox())!
  expect(tasks.y).toBeGreaterThan(approval.y + approval.height)
})
`;export{e as default};
