const t=`import { expect, hammer, open, test } from "../../tests/helpers"

test("runs once however often it is clicked while working", async ({ page }) => {
  await open(page, { c: "async-button", demo: "counted" })
  await hammer(page, page.getByRole("button"))
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("a double click on something quick runs it once, and a later press runs it again", async ({ page }) => {
  await open(page, { c: "async-button", demo: "quick" })
  const button = page.getByRole("button"), runs = page.getByTestId("runs")
  // Timed inside the page: a busy test machine would stretch the pause between two clicks.
  await button.evaluate(async (node: HTMLButtonElement) => { node.click(); await new Promise((done) => setTimeout(done, 150)); node.click() })
  await expect(button).toHaveAttribute("data-status", "success")
  await expect(runs).toHaveText("1")
  await page.waitForTimeout(600)
  await button.click()
  await expect(runs).toHaveText("2")
})

test("keeps its width and its focus from start to finish", async ({ page }) => {
  await open(page, { c: "async-button", demo: "normal" })
  const button = page.getByRole("button")
  const width = async () => (await button.boundingBox())!.width
  const before = await width()
  await button.focus()
  await page.keyboard.press("Enter")
  await expect(button).toHaveAttribute("data-status", "pending")
  expect(await width()).toBe(before)
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute("data-status", "success")
  expect(await width()).toBe(before)
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute("data-status", "idle", { timeout: 4000 })
  expect(await width()).toBe(before)
})

test("says how it ended, and a failure can be retried on the spot", async ({ page }) => {
  await open(page, { c: "async-button", demo: "failing" })
  const button = page.getByRole("button")
  await button.click()
  await expect(button).toHaveAccessibleName("Try again")
  await expect(page.getByRole("status")).toHaveText("That did not work. You can try again.")
  await button.click()
  await expect(button).toHaveAttribute("data-status", "pending")
})
`;export{t as default};
