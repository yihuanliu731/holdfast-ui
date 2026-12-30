const e=`import type { Page } from "@playwright/test"
import { expect, open, settled, test } from "../../tests/helpers"

const button = (page: Page) => page.locator("[data-slot=main-action]")
const ground = (page: Page) => page.locator("[data-slot=main-action-ground]")
const phone = { c: "main-action", width: 390, height: 700 }
/** Scrolls the page the way a finger does, a little at a time. */
const scroll = (page: Page, by: number, step = 8) => page.evaluate(([by, step]) => new Promise<void>((done) => {
  let left = Math.abs(by!)
  const go = () => {
    if (left <= 0) return done()
    window.scrollBy(0, Math.sign(by!) * Math.min(step!, left))
    left -= step!
    requestAnimationFrame(go)
  }
  go()
}), [by, step])

test("stands at the end of the title row, and floats at the thumb on a phone, never on the last row", async ({ page }) => {
  await open(page, { c: "main-action", demo: "form", width: 1000, height: 700 })
  const title = (await page.getByRole("heading", { name: "Orders" }).boundingBox())!, wide = (await button(page).boundingBox())!
  expect(wide.x).toBeGreaterThanOrEqual(title.x + title.width)
  expect(Math.abs(wide.y + wide.height / 2 - title.y - title.height / 2)).toBeLessThan(2)
  await page.setViewportSize({ width: 390, height: 700 })
  await expect.poll(async () => { const box = (await button(page).boundingBox())!; return [390 - box.x - box.width, 700 - box.y - box.height] }).toEqual([16, 16])
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await settled(page)
  const last = (await page.locator("li").last().boundingBox())!, box = (await button(page).boundingBox())!
  expect(last.y + last.height).toBeLessThanOrEqual(box.y)
})

test("folds to its icon under the scrolling hand, and has its words back on the way up", async ({ page }) => {
  await open(page, { ...phone, demo: "form" })
  const width = async () => (await button(page).boundingBox())!.width, full = await width()
  await scroll(page, 36)
  // Halfway there after half the way: it follows the hand, not a clock.
  const half = await width()
  expect(half).toBeLessThan(full - 10)
  expect(half).toBeGreaterThan(66)
  await scroll(page, 120)
  await expect.poll(width).toBe(56)
  await expect(button(page)).toHaveAccessibleName("New order")
  await scroll(page, -90)
  await expect.poll(width).toBeCloseTo(full, 0)
  await scroll(page, 200)
  await expect.poll(width).toBe(56)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(width).toBeCloseTo(full, 0)
})

for (const [where, size] of [["on a wide screen", { width: 900, height: 600 }], ["on a phone", { width: 390, height: 700 }]] as const) {
  test(\`\${where} the button itself grows into the form, and goes back into the button\`, async ({ page }) => {
    await open(page, { c: "main-action", demo: "form", ...size })
    const from = (await button(page).boundingBox())!
    // The first picture of the panel, and the last.
    await page.evaluate(() => {
      const seen = ((window as unknown as { __seen: number[][] }).__seen = [])
      const look = () => {
        const box = document.querySelector("[data-slot=main-action-ground]")?.getBoundingClientRect()
        if (box) (seen as number[][]).push([box.x, box.y, box.width, box.height])
        requestAnimationFrame(look)
      }
      requestAnimationFrame(look)
    })
    const seen = () => page.evaluate(() => (window as unknown as { __seen: number[][] }).__seen)
    await button(page).click()
    await expect(page.getByRole("dialog", { name: "New order" })).toBeVisible()
    await settled(page)
    const [first] = await seen(), large = (await ground(page).boundingBox())!
    expect(first![2]).toBeLessThan(from.width + (large.width - from.width) * 0.45)
    expect(first![0]! + first![2]!).toBeCloseTo(from.x + from.width, -1)
    expect(large.width).toBeGreaterThan(from.width * 2)
    await page.getByRole("button", { name: "Close" }).click()
    await expect(ground(page)).toHaveCount(0)
    const last = (await seen()).at(-1)!
    expect(last[2]).toBeLessThan(from.width + (large.width - from.width) * 0.35)
    await expect(button(page)).toBeFocused()
  })
}

test("by keyboard the form is there at once, and Escape goes back to the button", async ({ page }) => {
  await open(page, { ...phone, demo: "form" })
  await button(page).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByLabel("Customer")).toBeFocused()
  expect(await ground(page).evaluate((element) => element.getAnimations({ subtree: true }).filter((one) => !(one instanceof CSSTransition || one instanceof CSSAnimation)).length)).toBe(0)
  await page.keyboard.type("Ada")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("Ada")
  await expect(button(page)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByLabel("Customer")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(button(page)).toBeFocused()
})

test("unrolls into a few kinds of new things, and one press takes one of them", async ({ page }) => {
  await open(page, { ...phone, demo: "list" })
  await button(page).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: "Order" })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("Customer")
  await expect(button(page)).toBeFocused()
  // Held a little long, a press on the button is still a press on the button.
  const box = (await button(page).boundingBox())!
  await page.mouse.move(box.x + 30, box.y + 30)
  await page.mouse.down()
  await page.waitForTimeout(350)
  await page.mouse.up()
  await expect(page.getByRole("menu")).toBeVisible()
  await settled(page)
  await expect(page.getByTestId("log")).toHaveText("Customer")
  // The last line lies where the button was.
  const last = (await page.getByRole("menuitem").last().boundingBox())!
  expect(Math.abs(last.y + last.height / 2 - box.y - box.height / 2)).toBeLessThan(1)
  await page.getByRole("menuitem", { name: "Supplier" }).click()
  await expect(page.getByTestId("log")).toHaveText("Customer,Supplier")
})

test("turned round halfway it goes on from where it is", async ({ page }) => {
  await open(page, { c: "main-action", demo: "form", width: 900, height: 600 })
  await button(page).click()
  const jump = await page.evaluate(() => new Promise<number>((done) => {
    const box = () => document.querySelector("[data-slot=main-action-ground]")?.getBoundingClientRect().width ?? 0
    let last = 0, worst = 0, frames = 0, then = 0
    const look = (time: number) => {
      const now = box()
      // After a frame that was left out it may rightly be much further on.
      if (last && now && time - then < 34) worst = Math.max(worst, Math.abs(now - last))
      last = now
      then = time
      if (frames++ === 5) document.querySelector<HTMLElement>("[data-slot=dialog-close]")!.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }))
      if (now || frames < 8) requestAnimationFrame(look)
      else done(worst)
    }
    requestAnimationFrame(look)
  }))
  // 294 px is the whole way. A jump to either end would be most of it.
  expect(jump).toBeLessThan(150)
  await expect(button(page)).toBeFocused()
})

test("work that takes a while cannot be started twice", async ({ page }) => {
  await open(page, { c: "main-action", demo: "plain", width: 900, height: 600 })
  await button(page).click()
  await expect(button(page)).toHaveAttribute("aria-busy", "true")
  await button(page).click({ force: true })
  await page.keyboard.press("Enter")
  await expect(button(page)).not.toHaveAttribute("aria-busy", "true")
  await expect(page.getByTestId("log")).toHaveText("new")
})

test("goes and comes back quietly, without losing the keyboard, and gives way to what stands at the bottom", async ({ page }) => {
  await open(page, { ...phone, demo: "form" })
  const rest = (await button(page).boundingBox())!
  await page.getByRole("button", { name: "Select" }).click()
  // Now it is the turn of what is selected.
  await expect(button(page)).toBeHidden()
  await page.getByRole("button", { name: "Select" }).click()
  await expect(button(page)).toBeVisible()
  await page.getByRole("button", { name: "Say something" }).click()
  await expect.poll(async () => { const box = (await button(page).boundingBox())!, toast = (await page.locator("[data-slot=toast]").boundingBox())!; return toast.y - box.y - box.height }).toBeGreaterThanOrEqual(8)
  await page.locator("[data-slot=toast]").getByRole("button", { name: "Close" }).click()
  await expect.poll(async () => (await button(page).boundingBox())!.y).toBe(rest.y)
  await page.getByRole("button", { name: "Not for long" }).click()
  await button(page).focus()
  await expect(button(page)).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("MAIN")
  await page.getByRole("button", { name: "Allowed" }).click()
  await expect(button(page)).toBeVisible()
})

test("on a page read from right to left it floats, and grows, from the left", async ({ page }) => {
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { document.documentElement.dir = "rtl" }))
  await open(page, { ...phone, demo: "form" })
  const box = (await button(page).boundingBox())!
  expect(box.x).toBe(16)
  await page.setViewportSize({ width: 900, height: 600 })
  await expect(button(page)).not.toHaveAttribute("data-floating")
  const key = (await button(page).boundingBox())!
  await button(page).click()
  await settled(page)
  expect((await ground(page).boundingBox())!.x).toBeCloseTo(key.x, 0)
})
`;export{e as default};
