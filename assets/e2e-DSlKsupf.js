const e=`import { expect, expectFocusKept, open, test } from "../../tests/helpers"

const scene = { c: "toast-stack", demo: "one" }
const wide = async (page: import("@playwright/test").Page) => page.locator("[data-slot=toast]").evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().top)))

test("folds up into a stack, and fans out under the pointer", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Three" }).click()
  const toasts = page.locator("[data-slot=toast]")
  await expect(toasts).toHaveCount(3)
  // Folded up: edges, 10 px apart.
  await expect.poll(async () => { const [a, , c] = await wide(page); return a - c }).toBeLessThan(30)
  await toasts.first().hover()
  await expect.poll(async () => { const [a, b, c] = await wide(page); return [a - b, b - c] }).toEqual([60, 60])
  await page.mouse.move(20, 20)
  await expect.poll(async () => { const [a, , c] = await wide(page); return a - c }).toBeLessThan(30)
})

test("one toast tells the whole story: working, then done, in the same place", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Send" }).click()
  const one = page.locator("[data-slot=toast]")
  await expect(one).toContainText("Sending")
  const low = await one.evaluate((node) => { Object.assign(node, { seen: true }); return (node as HTMLElement).offsetHeight })
  // It waits as long as the work takes, far longer than the 700 ms of this scene.
  await page.waitForTimeout(1100)
  await page.getByRole("button", { name: "Finish" }).click()
  await expect(one).toContainText("Sent")
  await expect(one).toHaveCount(1)
  expect(await one.evaluate((node) => "seen" in node)).toBe(true)
  expect(await one.evaluate((node) => (node as HTMLElement).offsetHeight)).toBeGreaterThan(low)
})

test("closed too early, it still comes back when the work fails, and then it stays", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Send" }).click()
  const one = page.locator("[data-slot=toast]")
  await one.getByRole("button", { name: "Close" }).click()
  await expect(one).toHaveCount(0)
  await page.getByRole("button", { name: "Break" }).click()
  await expect(one).toContainText("Not sent")
  await page.mouse.move(20, 20)
  await page.waitForTimeout(1100)
  await expect(one).toHaveCount(1)
})

test("the time to undo stands still while the pointer is on it, and runs out afterwards", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Move" }).click()
  const one = page.locator("[data-slot=toast]")
  await one.hover()
  await page.waitForTimeout(2000)
  await expect(one).toHaveCount(1)
  await expect(page.getByTestId("log")).toHaveText("")
  await page.mouse.move(20, 20)
  await expect(one).toHaveCount(0)
  await expect(page.getByTestId("log")).toHaveText("gone")
})

test("Undo works once, however often it is pressed", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Move" }).click()
  const undo = page.getByRole("button", { name: "Undo" })
  await undo.evaluate((button: HTMLElement) => { for (let i = 0; i < 5; i++) button.click() })
  await expect(page.getByTestId("log")).toHaveText("undone,gone")
})

test("follows the hand: Escape puts it back, a quick throw sends it away", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Three" }).click()
  const toasts = page.locator("[data-slot=toast]"), front = toasts.first()
  await front.hover()
  await expect.poll(async () => { const [a, b] = await wide(page); return a - b }).toBe(60)
  const box = (await front.boundingBox())!, x = box.x + 100, y = box.y + 30
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 90, y, { steps: 6 })
  expect((await front.boundingBox())!.x).toBeCloseTo(box.x + 90, 0)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(toasts).toHaveCount(3)
  await expect.poll(async () => Math.round((await front.boundingBox())!.x)).toBe(Math.round(box.x))
  await page.mouse.move(x, y)
  await page.mouse.down()
  // Only 60 px, but fast.
  await page.mouse.move(x + 60, y, { steps: 2 })
  await page.mouse.up()
  await expect(toasts).toHaveCount(2)
})

test("by keyboard: F6 goes in, Escape closes one after the other, and the focus comes back", async ({ page }) => {
  await open(page, scene)
  const three = page.getByRole("button", { name: "Three" })
  await three.focus()
  await page.keyboard.press("Enter")
  const toasts = page.locator("[data-slot=toast]")
  await expect(toasts).toHaveCount(3)
  await page.keyboard.press("F6")
  await expect(page.getByRole("region", { name: "Notifications" })).toBeFocused()
  await expect.poll(async () => { const [a, b] = await wide(page); return a - b }).toBe(60)
  await page.keyboard.press("Tab")
  await expect(toasts.first()).toBeFocused()
  for (const left of [2, 1, 0]) {
    await page.keyboard.press("Escape")
    await expect(toasts).toHaveCount(left)
    await expectFocusKept(page)
  }
  await expect(three).toBeFocused()
})

test("what is said before the stack is on the page waits for it, in its latest words", async ({ page }) => {
  await open(page, { c: "toast-stack", demo: "early" })
  const toasts = page.locator("[data-slot=toast]")
  await expect(toasts).toHaveCount(2)
  await expect(toasts.filter({ hasText: "A new version is out" })).toHaveCount(1)
  await expect(toasts.filter({ hasText: "Never mind" })).toHaveCount(0)
  await page.getByRole("button", { name: "Take the stack away" }).click()
  await expect(toasts).toHaveCount(0)
  await page.getByRole("button", { name: "Say something" }).click()
  await page.getByRole("button", { name: "Put it back" }).click()
  await expect(toasts.filter({ hasText: "Said meanwhile" })).toHaveCount(1)
})

test("an action that is only sent once somebody waits for it is sent, once", async ({ page }) => {
  await open(page, { c: "toast-stack", demo: "early" })
  await page.getByRole("button", { name: "Move" }).click()
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(page.getByTestId("sent")).toHaveText("1")
})
`;export{e as default};
