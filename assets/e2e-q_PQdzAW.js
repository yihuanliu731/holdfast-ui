const e=`import { expect, hammer, movingTime, open, settled, test } from "../../tests/helpers"

const now = (page: import("@playwright/test").Page) => page.locator("li[aria-current=step]:visible")

test("goes forward and back, and says where you are each time", async ({ page }) => {
  await open(page, { c: "step-track", demo: "one" })
  await expect(now(page)).toContainText("Account")
  await expect(page.locator("[data-slot=live-region]")).toHaveText("")
  await page.getByRole("button", { name: "Next" }).click()
  await expect(now(page)).toContainText("Company")
  await expect(page.locator("[data-slot=live-region]")).toHaveText("Step 2 of 5: Company")
  await expect(page.locator("li:visible").first()).toHaveAttribute("data-state", "done")
  await page.getByRole("button", { name: "Back" }).click()
  await expect(page.locator("[data-slot=live-region]")).toHaveText("Step 1 of 5: Account")
})

test("by keyboard: back to a step that is behind, never to one ahead, and the focus stays on it", async ({ page }) => {
  await open(page, { c: "step-track" })
  const company = page.getByRole("button", { name: "Company" })
  await page.locator("[data-slot=step-track] ol:visible").getByRole("button").first().focus()
  await page.keyboard.press("Tab")
  await expect(company).toBeFocused()
  await page.keyboard.press("Tab")
  // Neither the current one nor those ahead are on the way.
  await expect(page.getByRole("button", { name: "Back" })).toBeFocused()
  await company.focus()
  await page.keyboard.press("Enter")
  await expect(now(page)).toContainText("Company")
  await expect(company).toBeFocused()
  await expect(page.getByRole("button", { name: "Ready" })).toHaveAttribute("aria-disabled", "true")
})

test("the line runs exactly as far as the step itself has come", async ({ page }) => {
  await open(page, { c: "step-track" })
  const share = await now(page).evaluate((li) => {
    const line = li.querySelector("[data-fill]")!, whole = line.parentElement!.getBoundingClientRect(), fill = line.getBoundingClientRect()
    return (fill.right - whole.left) / whole.width
  })
  expect(share).toBeCloseTo(0.6, 2)
})

test("pressed three times in a hurry, it still ends in the right place", async ({ page }) => {
  await open(page, { c: "step-track", demo: "one" })
  await hammer(page, page.getByRole("button", { name: "Next" }), 3)
  await expect(now(page)).toContainText("Review")
  await settled(page)
  expect(await page.locator("li:visible").evaluateAll((all) => all.map((li) => (li as HTMLElement).dataset.state))).toEqual(["done", "done", "done", "current", "todo"])
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: /Next|Finish/ }).click()
  await expect(page.locator("[data-slot=live-region]")).toHaveText("All steps done")
})

test("without room it is one line, which opens, and folds up again when a step is chosen", async ({ page }) => {
  await open(page, { c: "step-track", width: 390, height: 800 })
  const line = page.getByRole("button", { name: "Step 3 of 5" })
  await expect(line).toHaveAttribute("aria-expanded", "false")
  await line.focus()
  await page.keyboard.press("Enter")
  await expect(line).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Account" })).toBeFocused()
  await page.keyboard.press("Enter")
  const first = page.getByRole("button", { name: "Step 1 of 5" })
  await expect(first).toHaveAttribute("aria-expanded", "false")
  await expect(first).toBeFocused()
})

test("what needs attention says so in words, not only in red", async ({ page }) => {
  await open(page, { c: "step-track", demo: "trouble" })
  await expect(now(page)).toContainText("Needs attention: Papers")
  await expect(now(page)).toContainText("Upload a new one.")
  await expect(page.locator("li:visible").nth(1)).toContainText("Skipped: Company")
})

test("with reduced motion the next step is simply there", async ({ page }) => {
  await open(page, { c: "step-track", demo: "one", reduced: true })
  await page.getByRole("button", { name: "Next" }).click()
  expect(await movingTime(page)).toBe(0)
  await expect(now(page)).toContainText("Company")
})

test("an id that is no step counts as not begun, not as finished", async ({ page }) => {
  const states = () => page.locator("li:visible").evaluateAll((all) => all.map((li) => (li as HTMLElement).dataset.state))
  await open(page, { c: "step-track", demo: "unknown" })
  expect(await states()).toEqual(["todo", "todo", "todo", "todo", "todo"])
  await expect(now(page)).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(page.getByRole("button", { name: "Not started yet" })).toBeVisible()
  await expect(page.locator("[data-slot=step-track]")).not.toContainText("All steps done")
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.getByRole("button", { name: "Begin" }).click()
  await expect(now(page)).toContainText("Company")
  await expect(page.locator("[data-slot=live-region]")).toHaveText("Step 2 of 5: Company")
})

test("from right to left, the line begins on the right and runs to the left", async ({ page }) => {
  await open(page, { c: "step-track", demo: "rtl" })
  const at = await now(page).evaluate((li) => {
    const line = li.querySelector("[data-fill]")!, whole = line.parentElement!.getBoundingClientRect(), fill = line.getBoundingClientRect(), dot = li.querySelector("[data-slot=step-dot]")!.getBoundingClientRect(), next = li.nextElementSibling!.querySelector("[data-slot=step-dot]")!.getBoundingClientRect()
    return { share: (whole.right - fill.left) / whole.width, before: dot.left - whole.right, after: whole.left - next.right }
  })
  expect(at.share).toBeCloseTo(0.6, 2)
  // The same six pixels at both ends, between the dots.
  expect(at.before).toBeCloseTo(6, 0)
  expect(at.after).toBeCloseTo(6, 0)
  await page.setViewportSize({ width: 390, height: 800 })
  const part = await page.getByRole("button", { name: "Step 3 of 5" }).locator("span.block.size-full").nth(2).evaluate((fill) => {
    const whole = fill.parentElement!.getBoundingClientRect()
    return (whole.right - fill.getBoundingClientRect().left) / whole.width
  })
  expect(part).toBeCloseTo(0.6, 1)
})
`;export{e as default};
