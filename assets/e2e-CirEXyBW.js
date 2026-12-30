const e=`import type { Page } from "@playwright/test"
import { expect, expectFocusKept, hammer, open, pressBeforeRedraw, test } from "../../tests/helpers"

const step = (page: Page, text: string) => page.getByRole("listitem").filter({ hasText: text })
const run = (page: Page) => page.getByRole("button", { name: /^(Run|Running…|Finished)$/ })
const why = (page: Page) => run(page).evaluate((button) => document.getElementById(button.getAttribute("aria-describedby")!)!.textContent)

test("says how many steps still need a decision, and does not run until then", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  await expect(run(page)).toHaveAttribute("aria-disabled", "true")
  expect(await why(page)).toBe("3 steps still need a decision.")
  await step(page, "due date").getByRole("button", { name: "Approve" }).click()
  await step(page, "date field").getByRole("button", { name: "Skip" }).click()
  expect(await why(page)).toBe("1 step still needs a decision.")
  await hammer(page, run(page))
  await expect(page.getByTestId("calls")).toHaveText("")
})

test("says so when every step is skipped, and does not run", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  for (const button of await page.getByRole("button", { name: "Skip" }).all()) await button.click()
  await expect(run(page)).toHaveAttribute("aria-disabled", "true")
  expect(await why(page)).toBe("Every step is skipped. Approve at least one to run.")
  await run(page).click({ force: true })
  await expect(page.getByTestId("calls")).toHaveText("")
})

test("says so when there are no steps", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "empty" })
  await expect(run(page)).toHaveAttribute("aria-disabled", "true")
  expect(await why(page)).toBe("There are no steps to run.")
})

test("a decision can be taken back, and “approve the rest” leaves skipped steps alone", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  const skip = step(page, "date field").getByRole("button", { name: "Skip" })
  await skip.click()
  await skip.click()
  await expect(skip).toHaveAttribute("aria-pressed", "false")
  expect(await why(page)).toBe("3 steps still need a decision.")
  await skip.click()
  await page.getByRole("button", { name: "Approve the rest" }).click()
  await expect(skip).toHaveAttribute("aria-pressed", "true")
  expect(await why(page)).toBe("2 of 3 steps will run.")
})

test("runs the approved steps once, and the total and progress never go back", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  await step(page, "date field").getByRole("button", { name: "Skip" }).click()
  await page.getByRole("button", { name: "Approve the rest" }).click()
  await hammer(page, run(page))
  await expect(page.getByTestId("calls")).toHaveText("schema,mail")
  const bar = page.getByRole("progressbar")
  await expect(bar).toHaveAttribute("aria-valuemax", "2")
  await expect(bar).toHaveAttribute("aria-valuenow", "0")
  await page.getByRole("button", { name: "Finish first" }).click()
  await expect(bar).toHaveAttribute("aria-valuenow", "1")
  await page.getByRole("button", { name: "Clear decisions" }).click()
  await page.getByRole("button", { name: "Retry first" }).click()
  await expect(bar).toHaveAttribute("aria-valuemax", "2")
  await expect(bar).toHaveAttribute("aria-valuenow", "1")
  await page.getByRole("button", { name: "Finish all" }).click()
  await expect(bar).toHaveAttribute("aria-valuenow", "2")
  await expect(run(page)).toHaveAccessibleName("Finished")
  await expect(page.locator("[data-slot=live-region]")).toHaveText("Finished. 2 of 2 finished")
})

test("can be reviewed and run from the keyboard, with arrows between steps", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  const approve = (text: string) => step(page, text).getByRole("button", { name: "Approve" })
  await approve("due date").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  await expect(approve("date field")).toBeFocused()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowUp")
  await expect(approve("date field")).toBeFocused()
  await run(page).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("calls")).toHaveText("schema,form,mail")
  await expect(run(page)).toBeFocused()
  await expectFocusKept(page)
})

test("single letters do nothing", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  await page.getByRole("button", { name: "Approve", exact: true }).first().focus()
  for (const key of ["a", "s", "y", "n"]) await page.keyboard.press(key)
  expect(await why(page)).toBe("3 steps still need a decision.")
})

test("says so when the run could not be started, and starts on the next try", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "refused" })
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(page.getByRole("alert")).toHaveText("It did not start. You can run it again. The agent is offline.")
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(page.getByRole("alert")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Running…" })).toBeVisible()
})

test("a press between the plan being handed over and the screen saying so does not start it twice", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "slow" })
  await pressBeforeRedraw(run(page))
  await run(page).click()
  await expect(run(page)).toHaveText("Running…")
  await expect(page.getByTestId("calls")).toHaveText("1")
})

test("the highlight lies exactly behind the choice, also where the page is scaled", async ({ page }) => {
  await open(page, { c: "plan-review", demo: "driven" })
  await page.evaluate(() => { document.querySelector<HTMLElement>("[data-slot=plan-review]")!.style.transform = "scale(0.8)" })
  for (const name of ["Approve", "Skip"]) {
    const button = step(page, "date field").getByRole("button", { name })
    await button.click()
    await expect.poll(async () => {
      const want = (await button.boundingBox())!, got = (await step(page, "date field").locator("[data-slot=glide]").boundingBox())!
      return Math.max(Math.abs(want.x - got.x), Math.abs(want.y - got.y), Math.abs(want.width - got.width))
    }).toBeLessThan(1)
  }
})
`;export{e as default};
