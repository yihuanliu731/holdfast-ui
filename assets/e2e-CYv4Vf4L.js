const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "tip-group", demo: "one" }
const tip = (page: import("@playwright/test").Page) => page.locator("[data-slot=tip-sheet]")
const button = (page: import("@playwright/test").Page, name: string) => page.getByRole("button", { name, exact: true })
const middle = (box: { x: number; width: number }) => box.x + box.width / 2

test("the first one waits a moment, the next are there at once", async ({ page }) => {
  await open(page, scene)
  await button(page, "Bold").hover()
  await page.waitForTimeout(150)
  await expect(tip(page)).toHaveCount(0)
  await expect(tip(page)).toContainText("Bold")
  await button(page, "Strikethrough").hover()
  await expect(tip(page)).toContainText("Strikethrough", { timeout: 250 })
})

test("it is one tip that glides over: the same one, seen on the way, and as wide as its words", async ({ page }) => {
  await open(page, scene)
  await button(page, "Bold").hover()
  await expect(tip(page)).toContainText("⌘B")
  await page.waitForTimeout(300)
  const from = (await tip(page).boundingBox())!, target = (await button(page, "Strikethrough").boundingBox())!
  const way = await tip(page).evaluate((node) => new Promise<number[]>((done) => {
    const seen: number[] = [], look = () => { const box = node.getBoundingClientRect(); seen.push(box.x + box.width / 2); if (seen.length < 40) requestAnimationFrame(look); else done(seen) }
    look()
    ;(window as unknown as { __ready: boolean }).__ready = true
    document.querySelectorAll("button")[1]!.focus({ focusVisible: true } as FocusOptions)
  }))
  const start = middle(from), end = middle(target)
  // Somewhere in between, not here and then there.
  expect(way.filter((x) => x > start + (end - start) * 0.2 && x < start + (end - start) * 0.8).length).toBeGreaterThan(1)
  await expect.poll(async () => Math.abs(middle((await tip(page).boundingBox())!) - end)).toBeLessThan(1.5)
  expect((await tip(page).boundingBox())!.width).toBeGreaterThan(from.width + 30)
})

test("by keyboard: it follows the focus at once, and Escape puts it away without moving the focus", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  await expect(tip(page)).toContainText("Bold")
  await page.keyboard.press("Tab")
  await expect(tip(page)).toContainText("Strikethrough")
  await page.keyboard.press("Tab")
  await expect(tip(page)).toContainText("Paste an address.")
  await page.keyboard.press("Escape")
  await expect(tip(page)).toHaveCount(0)
  await expect(button(page, "Link")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(button(page, "After")).toBeFocused()
  await expect(tip(page)).toHaveCount(0)
})

test("the shortcut and the longer text belong to the button for screen readers too", async ({ page }) => {
  await open(page, scene)
  await expect(button(page, "Bold")).toHaveAttribute("aria-keyshortcuts", "Meta+B")
  await expect(button(page, "Strikethrough")).toHaveAttribute("aria-keyshortcuts", "Meta+Shift+X")
  await expect(button(page, "Link")).toHaveAccessibleDescription("Paste an address.")
})

test("never in the way of a press, however quickly it is repeated", async ({ page }) => {
  await open(page, scene)
  await button(page, "Bold").hover()
  await expect(tip(page)).toBeVisible()
  for (let i = 0; i < 4; i++) await page.mouse.down().then(() => page.mouse.up())
  await expect(page.getByTestId("pressed")).toHaveText("4")
  await expect(tip(page)).toHaveCount(0)
})

test("stays inside the window at both edges, with the longest words", async ({ page }) => {
  await open(page, { c: "tip-group", demo: "worst", width: 360, height: 640 })
  for (const name of ["Left edge", "Right edge"]) {
    await button(page, name).hover()
    await expect(tip(page)).toBeVisible()
    await page.waitForTimeout(500)
    const box = (await tip(page).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(7)
    expect(box.x + box.width).toBeLessThanOrEqual(353)
  }
})

test("on a page from right to left, the tip still stands over its button, and a shortcut reads the same way", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const strike = button(page, "Strikethrough")
  await strike.hover()
  await expect(tip(page)).toContainText("Strikethrough")
  await expect.poll(async () => Math.abs(middle((await tip(page).boundingBox())!) - middle((await strike.boundingBox())!))).toBeLessThan(1.5)
  const keys = await tip(page).locator("kbd").evaluateAll((all) => all.map((key) => ({ text: key.textContent, x: key.getBoundingClientRect().x })).sort((a, b) => a.x - b.x).map(({ text }) => text))
  expect(keys).toEqual(["⌘", "⇧", "X"])
  // The words come first, which is on the right here, and the keys stand at the other end with the smaller gap.
  const gap = await tip(page).evaluate((sheet) => { const box = sheet.getBoundingClientRect(), all = [...sheet.querySelectorAll("kbd")].map((key) => key.getBoundingClientRect().left); return Math.min(...all) - box.left })
  expect(gap).toBeLessThan(6)
  await button(page, "Bold").hover()
  await expect(tip(page)).toContainText("Bold")
  await expect.poll(() => tip(page).locator("kbd").first().evaluate((key) => {
    const words = document.createTreeWalker(key, NodeFilter.SHOW_TEXT).nextNode()!
    // Still the one before.
    if (words.textContent !== "⌘B") return false
    const range = document.createRange(), place = (at: number) => { range.setStart(words, at); range.setEnd(words, at + 1); return range.getBoundingClientRect().x }
    return place(0) < place(1)
  })).toBe(true)
})
`;export{e as default};
