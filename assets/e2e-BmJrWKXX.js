const e=`import { expect, hammer, open, test } from "../../tests/helpers"

const scene = { c: "tool-call", demo: "driven" }
const list = "[data-slot=tool-calls]"

test("folds into one line when everything has worked, and opens again by keyboard", async ({ page }) => {
  await open(page, scene)
  const header = page.locator(\`\${list} > button\`)
  await expect(header).toHaveAttribute("aria-expanded", "true")
  await page.getByRole("button", { name: "Finish" }).click()
  await expect(header).toHaveText("Used 1 tool in 1.2 s")
  await expect(header).toHaveAttribute("aria-expanded", "false")
  await header.focus()
  await page.keyboard.press("Enter")
  await expect(header).toHaveAttribute("aria-expanded", "true")
  await page.getByRole("button", { name: /Read the notes/ }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("group", { name: "Arguments" })).toContainText("notes.md")
  await expect(page.getByRole("group", { name: "Result" })).toContainText("12")
})

test("once somebody has opened or closed it, it no longer folds by itself", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: /Reading the notes/ }).click()
  await page.getByRole("button", { name: "Finish" }).click()
  await page.waitForTimeout(1500)
  await expect(page.locator(\`\${list} > button\`)).toHaveAttribute("aria-expanded", "true")
})

test("a failed call opens by itself and is tried again in the same row, keeping the failed stretch", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Fail", exact: true }).click()
  await expect(page.getByText("No such file.")).toBeVisible()
  const retry = page.getByRole("button", { name: "Try again" })
  await retry.focus()
  await page.keyboard.press("Enter")
  await page.getByRole("button", { name: "Accept retry" }).click()
  await expect(page.locator("[data-slot=tool-call]")).toHaveCount(1)
  await expect(page.locator("[data-slot=tool-call]")).toHaveAttribute("data-state", "running")
  await expect(page.locator("[data-lane] [data-bar]")).toHaveCount(2)
  await page.getByRole("button", { name: "Finish" }).click()
  await page.waitForTimeout(1500)
  await expect(page.locator(\`\${list} > button\`)).toHaveAttribute("aria-expanded", "true")
})

test("pressing retry again and again asks once, and a retry that does not start says so", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Fail", exact: true }).click()
  await page.waitForTimeout(600)
  await hammer(page, page.getByRole("button", { name: "Try again" }))
  await expect(page.getByTestId("tries")).toHaveText("1")
  await page.getByRole("button", { name: "Refuse retry" }).click()
  await expect(page.getByRole("alert").filter({ hasText: "The retry did not start." })).toBeVisible()
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()
})

test("when the retry button goes, the focus goes to its row", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Fail", exact: true }).click()
  await page.getByRole("button", { name: "Try again" }).focus()
  await page.keyboard.press("Enter")
  // Pressed without moving the focus, as the parent's answer would arrive.
  await page.getByRole("button", { name: "Accept retry" }).evaluate((b: HTMLElement) => b.click())
  await expect(page.locator("[data-slot=tool-call] > button")).toBeFocused()
})

test("every row is measured on one scale, so calls side by side overlap", async ({ page }) => {
  await open(page, { c: "tool-call", demo: "folded" })
  await page.locator(\`\${list} > button\`).press("Enter")
  const boxes = await page.locator("[data-lane] [data-bar]").evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().toJSON() as DOMRect))
  expect(boxes[1]!.x).toBeLessThan(boxes[0]!.right)
  expect(boxes[3]!.x).toBeGreaterThan(boxes[2]!.right)
  expect(boxes[1]!.width / boxes[0]!.width).toBeCloseTo(3400 / 1600, 1)
})

test("on a right-to-left page time still runs from left to right", async ({ page }) => {
  await open(page, { c: "tool-call", demo: "folded" })
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await page.locator(\`\${list} > button\`).press("Enter")
  const x = await page.locator("[data-lane] [data-bar]").evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().x))
  expect(x[3]).toBeGreaterThan(x[0]!)
})
`;export{e as default};
