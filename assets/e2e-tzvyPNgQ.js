const a=`import type { Page } from "@playwright/test"
import { expect, hammer, open, pressBeforeRedraw, test } from "../../tests/helpers"

const scene = { c: "slide-confirm", demo: "counted" }
const root = (page: Page) => page.locator("[data-slot=slide-confirm]")
const knob = (page: Page) => page.getByRole("button")
/** Takes hold of the knob and moves it by \`share\` of the way. */
const pull = async (page: Page, share: number) => {
  const box = (await root(page).boundingBox())!, at = (await knob(page).boundingBox())!, x = at.x + at.width / 2, y = at.y + at.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + (box.width - 48) * share, y, { steps: 8 })
  return at
}

const said = (page: Page) => page.locator("[data-slot=live-region]")

test("confirms only when it is let go at the end, and says how it went", async ({ page }) => {
  await open(page, scene)
  await pull(page, 1)
  await expect(page.getByTestId("runs")).toHaveText("0")
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "pending")
  await expect(root(page)).toHaveAttribute("data-status", "success")
  await expect(said(page)).toHaveText("Done")
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("let go halfway, it runs back and nothing happens", async ({ page }) => {
  await open(page, scene)
  const at = await pull(page, 0.7)
  await page.mouse.up()
  await expect.poll(async () => Math.round((await knob(page).boundingBox())!.x)).toBe(Math.round(at.x))
  await expect(root(page)).toHaveAttribute("data-status", "idle")
  await expect(page.getByTestId("runs")).toHaveText("0")
})

test("Escape at the very end still takes it back", async ({ page }) => {
  await open(page, scene)
  const at = await pull(page, 1.1)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect.poll(async () => Math.round((await knob(page).boundingBox())!.x)).toBe(Math.round(at.x))
  await expect(page.getByTestId("runs")).toHaveText("0")
})

test("works by keyboard: Enter gives it a push, the second Enter confirms, and the focus stays", async ({ page }) => {
  await open(page, scene)
  await expect(knob(page)).toHaveAccessibleName("Slide to pay")
  await knob(page).focus()
  await page.keyboard.press("Enter")
  await expect(knob(page)).toHaveAccessibleName("Press Enter again to confirm")
  await page.keyboard.press("Escape")
  await expect(knob(page)).toHaveAccessibleName("Slide to pay")
  // A double tap is one press, not an answer.
  await knob(page).evaluate((node: HTMLButtonElement) => { node.click(); node.click() })
  await expect(root(page)).toHaveAttribute("data-status", "armed")
  await page.waitForTimeout(350)
  await page.keyboard.press("Enter")
  await expect(root(page)).toHaveAttribute("data-status", "success")
  await expect(knob(page)).toBeFocused()
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("clicks on the knob do nothing, and presses at the very end do not run it a second time", async ({ page }) => {
  await open(page, { c: "slide-confirm", demo: "quick" })
  await hammer(page, knob(page))
  await expect(root(page)).toHaveAttribute("data-status", "idle")
  await page.waitForTimeout(450)
  await pressBeforeRedraw(knob(page))
  await pull(page, 1)
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "success")
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("a failure brings the knob back and says why, and it can be tried again", async ({ page }) => {
  await open(page, { c: "slide-confirm", demo: "failing" })
  const at = await pull(page, 1)
  await page.mouse.up()
  await expect(said(page)).toHaveText("The card was declined.")
  await expect(root(page).getByRole("paragraph")).toHaveText("The card was declined.")
  await expect.poll(async () => Math.round((await knob(page).boundingBox())!.x)).toBe(Math.round(at.x))
  await pull(page, 1)
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "pending")
  await expect(page.getByTestId("runs")).toHaveText("2")
})

test("from right to left, it starts on the right", async ({ page }) => {
  await open(page, { c: "slide-confirm", demo: "rtl" })
  const box = (await root(page).boundingBox())!, at = (await knob(page).boundingBox())!
  expect(at.x).toBeGreaterThan(box.x + box.width / 2)
  await pull(page, -1)
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "success")
})

test("the knob stays under the hand on a page that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const box = (await root(page).boundingBox())!, at = (await knob(page).boundingBox())!, x = at.x + at.width / 2, y = at.y + at.height / 2, way = box.width - 24
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + way / 2, y, { steps: 8 })
  // It is a little heavier at the start: at half the way the hand is 7% ahead.
  await expect.poll(async () => { const now = (await knob(page).boundingBox())!; return Math.abs(now.x + now.width / 2 - x - way * 0.43) }).toBeLessThan(1)
  await page.mouse.move(x + way, y, { steps: 8 })
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "success")
})

test("keeps its direction in a part that reads the other way than the page", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await pull(page, 1)
  const box = (await root(page).boundingBox())!
  await expect.poll(async () => { const at = (await knob(page).boundingBox())!; return Math.abs(at.x + at.width + 4 - box.x - box.width) }).toBeLessThan(1)
  await page.mouse.up()
  await expect(root(page)).toHaveAttribute("data-status", "success")
})
`;export{a as default};
