const t=`import type { Page } from "@playwright/test"
import { expect, hammer, open, pressBeforeRedraw, test } from "../../tests/helpers"

const scene = { c: "hold-button", demo: "counted" }
const press = async (page: Page) => {
  const box = (await page.getByRole("button").boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  return box
}

const said = (page: Page) => page.locator("[data-slot=live-region]")

test("runs once when it has been held long enough, and says how it went", async ({ page }) => {
  await open(page, scene)
  const button = page.getByRole("button")
  await press(page)
  await expect(button).toHaveAttribute("data-status", "holding")
  await expect(page.getByTestId("runs")).toHaveText("0")
  await expect(button).toHaveAttribute("data-status", "pending")
  // Still held, long after it was full: that is no second time.
  await page.waitForTimeout(900)
  await page.mouse.up()
  await expect(button).toHaveAttribute("data-status", "success")
  await expect(said(page)).toHaveText("Done")
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("letting go early, leaving the button, Escape and another window all take it back", async ({ page }) => {
  await open(page, scene)
  const button = page.getByRole("button")
  const ways = [
    () => page.mouse.up(),
    (box: { x: number; y: number }) => page.mouse.move(box.x - 60, box.y),
    () => page.keyboard.press("Escape"),
    () => page.evaluate(() => window.dispatchEvent(new Event("blur"))),
  ]
  for (const way of ways) {
    const box = await press(page)
    await expect(button).toHaveAttribute("data-status", "holding")
    await way(box)
    await expect(button).toHaveAttribute("data-status", "idle")
    await page.mouse.up()
  }
  await page.waitForTimeout(700)
  await expect(page.getByTestId("runs")).toHaveText("0")
})

test("works by keyboard: hold the space bar, and let go early to take it back", async ({ page }) => {
  await open(page, scene)
  const button = page.getByRole("button")
  await button.focus()
  await page.keyboard.down("Space")
  // A key that is held repeats itself.
  await page.keyboard.down("Space")
  await page.waitForTimeout(450)
  await page.keyboard.up("Space")
  await expect(button).toHaveAttribute("data-status", "idle")
  await page.keyboard.down("Space")
  await expect(button).toHaveAttribute("data-status", "success")
  await page.keyboard.up("Space")
  await expect(page.getByTestId("runs")).toHaveText("1")
  await expect(button).toBeFocused()
})

test("who cannot hold can press twice, by key or by screen reader, and a double tap is not enough", async ({ page }) => {
  await open(page, scene)
  const button = page.getByRole("button")
  await expect(button).toHaveAccessibleDescription("Hold for 0.6 seconds, or press twice.")
  await button.focus()
  await page.keyboard.press("Enter")
  await expect(button).toHaveAccessibleName("Press again to confirm")
  await page.keyboard.press("Escape")
  await expect(button).toHaveAccessibleName("Delete")
  // A screen reader sends a click, with no hand and no key.
  await button.evaluate(async (node: HTMLButtonElement) => { node.click(); node.click() })
  await expect(button).toHaveAttribute("data-status", "armed")
  await expect(said(page)).toHaveText("Press again to confirm")
  await page.waitForTimeout(350)
  await button.evaluate((node: HTMLButtonElement) => node.click())
  await expect(button).toHaveAttribute("data-status", "success")
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("quick clicks do nothing, and presses at the very end do not run it a second time", async ({ page }) => {
  await open(page, { c: "hold-button", demo: "quick" })
  const button = page.getByRole("button")
  await hammer(page, button)
  await expect(page.getByTestId("runs")).toHaveText("0")
  await expect(button).toHaveAttribute("data-status", "idle")
  await page.waitForTimeout(450)
  await pressBeforeRedraw(button)
  await press(page)
  await expect(button).toHaveAttribute("data-status", "success")
  await page.mouse.up()
  await expect(page.getByTestId("runs")).toHaveText("1")
})

test("a failure is said, and can be tried again on the spot", async ({ page }) => {
  await open(page, { c: "hold-button", demo: "failing" })
  const button = page.getByRole("button")
  await press(page)
  await expect(button).toHaveAccessibleName("Hold to try again")
  await page.mouse.up()
  await expect(said(page)).toHaveText("That did not work. You can try again.")
  await press(page)
  await expect(button).toHaveAttribute("data-status", "pending")
  await expect(page.getByTestId("runs")).toHaveText("2")
})

test("does what it says when it is full, also when that has just changed", async ({ page }) => {
  await open(page, { c: "hold-button", demo: "changing" })
  const button = page.getByRole("button", { name: /^Delete/ }), next = page.getByRole("button", { name: "Choose the next one" })
  const box = (await button.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(300)
  await page.mouse.up()
  // The colour is still running out.
  await next.evaluate((node: HTMLButtonElement) => node.click())
  await page.mouse.down()
  await expect(page.getByTestId("log")).toHaveText("B")
  await page.mouse.up()
  await expect(button).toHaveAttribute("data-status", "idle")
  await page.mouse.down()
  await page.waitForTimeout(200)
  await next.evaluate((node: HTMLButtonElement) => node.click())
  await expect(page.getByTestId("log")).toHaveText("B,C")
  await page.mouse.up()
})

test("works inside a tooltip, and next to a ref and events of your own", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await open(page, { c: "hold-button", demo: "shared" })
  for (const [name, log] of [["With a tip", "tip"], ["With a ref", "tip,down,BUTTON"]] as const) {
    const box = (await page.getByRole("button", { name }).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect(page.getByTestId("log")).toHaveText(log)
    await page.mouse.up()
  }
  expect(errors).toEqual([])
})
`;export{t as default};
