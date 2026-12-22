import { expect, expectFocusKept, open, test } from "../../tests/helpers"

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

test("keeps an answer given while you look at other tasks", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("button", { name: "Approve once" }).and(page.locator(":not([aria-disabled=true])")).click()
  await expect(page.locator("[data-slot=approval-record]")).toBeVisible()
  await page.getByRole("button", { name: /Write the release notes/ }).click()
  await expect(page.locator("[data-slot=approval-record]")).toBeVisible()
  await expect(page.getByTestId("answers")).toHaveText("migrate:once")
})

test("keeps plan decisions while you look elsewhere, and runs what was approved", async ({ page }) => {
  await open(page, { c })
  const plan = page.locator("[data-slot=plan-review]")
  await plan.getByRole("button", { name: "Approve all" }).click()
  await page.getByRole("button", { name: /Fix the flaky tests/ }).click()
  await page.getByRole("button", { name: /Ship the new checkout/ }).click()
  await plan.getByRole("button", { name: "Run", exact: true }).click()
  await expect(plan).toHaveAttribute("data-phase", "done", { timeout: 6000 })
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
  expect(Math.abs(run.x - tasks.x)).toBeLessThan(1)
})
