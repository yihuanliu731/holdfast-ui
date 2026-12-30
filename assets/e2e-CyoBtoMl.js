const e=`import type { Page } from "@playwright/test"
import { expect, expectAxeClean, hammer, open, settled, test } from "../../tests/helpers"

const scene = { c: "image-viewer", demo: "one", width: 1000, height: 760 }
const thumb = (page: Page, n: number) => page.locator("[data-thumb]").nth(n)
const picture = (page: Page) => page.locator("[data-current]")
const value = (page: Page) => page.getByTestId("open")
/** Takes the middle of the picture by hand. */
async function take(page: Page) {
  await settled(page)
  const box = (await picture(page).boundingBox())!, at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  return { ...at, box }
}

test("opens, turns and closes by keyboard alone, and the focus comes back to the picture that was open", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 0).press("Enter")
  await expect(page.getByRole("dialog", { name: /^Picture 1 of 7/ })).toBeVisible()
  await expectAxeClean(page)
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(value(page)).toHaveText("2")
  await expect(page.locator("[data-slot=image-viewer-popup] [role=status]")).toHaveText(/^Picture 3 of 7: Sand dunes/)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(thumb(page, 2)).toBeFocused()
  await expect(thumb(page, 2).locator("img")).toHaveCSS("opacity", "1")
})

test("the picture grows out of its thumbnail and flies back into it", async ({ page }) => {
  await open(page, scene)
  const home = (await thumb(page, 1).boundingBox())!
  // Every flight waits at its start until it is looked at, however busy the machine is.
  await page.evaluate(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...how) {
      const flight = animate.apply(this, how)
      if (this.matches("[data-current], [data-slot=image-viewer-popup]")) flight.pause()
      return flight
    }
  })
  /** Where the picture is at the first moment of its way in, or at the last one of its way out. */
  const place = (end: boolean) => picture(page).evaluate((e, last) => {
    const flight = e.getAnimations()[0]!
    flight.currentTime = last ? 399.9 : 0
    const box = e.getBoundingClientRect(), cut = getComputedStyle(e).clipPath.match(/-?[\\d.]+(e-\\d+)?px/g)!.map(parseFloat), scale = Number(getComputedStyle(e).scale)
    return { x: Math.round(box.x + (cut[1] ?? cut[0]!) * scale), y: Math.round(box.y + cut[0]! * scale) }
  }, end)
  await thumb(page, 1).click()
  const start = await place(false)
  expect(Math.abs(start.x - home.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(start.y - home.y)).toBeLessThanOrEqual(1)
  await expect(thumb(page, 1).locator("img")).toHaveCSS("opacity", "0")
  await picture(page).evaluate((e) => e.getAnimations().forEach((a) => a.finish()))
  await page.keyboard.press("Escape")
  const last = await place(true)
  expect(Math.abs(last.x - home.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(last.y - home.y)).toBeLessThanOrEqual(1)
})

test("swiping past the middle turns to the next picture, and a short pull goes back", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 0).click()
  const { x, y } = await take(page)
  await page.mouse.move(x - 120, y, { steps: 6 })
  await page.waitForTimeout(100)
  await page.mouse.up()
  await expect(value(page)).toHaveText("0")
  await take(page)
  await page.mouse.move(x - 520, y, { steps: 6 })
  await page.mouse.up()
  await expect(value(page)).toHaveText("1")
})

test("pulling down makes it smaller and puts it away, Escape on the way puts it back", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 0).click()
  const { x, y, box } = await take(page)
  await page.mouse.move(x, y + 200, { steps: 8 })
  expect((await picture(page).boundingBox())!.width).toBeLessThan(box.width * 0.9)
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(value(page)).toHaveText("0")
  await settled(page)
  expect((await picture(page).boundingBox())!.width).toBeCloseTo(box.width, 0)
  await take(page)
  await page.mouse.move(x, y + 260, { steps: 8 })
  await page.mouse.up()
  await expect(value(page)).toHaveText("null")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("the wheel zooms in on the spot under the pointer, and the picture cannot be lost past its edge", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 0).click()
  await settled(page)
  const box = (await picture(page).boundingBox())!, spot = { x: box.x + box.width * 0.75, y: box.y + box.height * 0.3 }
  await page.mouse.move(spot.x, spot.y)
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -120)
  await settled(page)
  const large = (await picture(page).boundingBox())!
  expect(large.width / box.width).toBeGreaterThan(2)
  expect((spot.x - large.x) / large.width).toBeCloseTo(0.75, 1)
  await page.mouse.down()
  await page.mouse.move(spot.x + 2000, spot.y, { steps: 5 })
  await page.mouse.up()
  await settled(page)
  const stage = (await page.locator("[data-slot=image-viewer-stage]").boundingBox())!
  expect((await picture(page).boundingBox())!.x).toBeLessThanOrEqual(stage.x + 1)
  await page.getByRole("button", { name: /Fit to the screen/ }).click()
  await settled(page)
  expect((await picture(page).boundingBox())!.width).toBeCloseTo(box.width, 0)
})

test("a double press zooms in and out again", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 0).click()
  await settled(page)
  const width = (await picture(page).boundingBox())!.width
  await picture(page).dblclick()
  await settled(page)
  expect((await picture(page).boundingBox())!.width / width).toBeCloseTo(2.5, 1)
  await page.waitForTimeout(350)
  await picture(page).dblclick()
  await settled(page)
  expect((await picture(page).boundingBox())!.width).toBeCloseTo(width, 0)
})

test("pressing next again and again stops at the last picture, and keeps the focus", async ({ page }) => {
  await open(page, scene)
  await thumb(page, 3).click()
  await settled(page)
  const next = page.getByRole("button", { name: "Next picture" })
  await next.focus()
  await hammer(page, next, 9)
  await expect(value(page)).toHaveText("6")
  await expect(next).toBeFocused()
  await expect(next).toHaveAttribute("aria-disabled", "true")
})

test("shows the thumbnail until the large picture is there, and says when it does not come", async ({ page }) => {
  let answer = () => {}
  let tries = 0
  await page.route("**/late.svg", async (route) => {
    if (!tries++) { await new Promise<void>((done) => { answer = done }); return route.abort() }
    return route.fulfill({ contentType: "image/svg+xml", body: \`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"/>\` })
  })
  await open(page, { ...scene, demo: "late" })
  await thumb(page, 0).click()
  await expect(picture(page).locator("img[alt='']")).toBeVisible()
  answer()
  await expect(picture(page).getByRole("alert")).toContainText("This picture could not be loaded.")
  await picture(page).getByRole("button", { name: "Try again" }).click()
  await expect(picture(page).getByRole("img", { name: /lighthouse/ })).toBeVisible()
  await expect(picture(page).getByRole("alert")).toHaveCount(0)
})

/** What the page around it does. */
const page_ = (page: Page, what: "setHere" | "setOpen", value: number | null) => page.evaluate(([w, v]) => (window as unknown as Record<string, (v: unknown) => void>)[w as string]!(v), [what, value])

test("opened from a link before the pictures are there, it waits, and opens the right one when they come", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await open(page, { ...scene, demo: "link" })
  await expect(value(page)).toHaveText("2")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page_(page, "setHere", 7)
  await expect(page.getByRole("dialog", { name: /^Picture 3 of 7: Sand dunes/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(thumb(page, 2)).toBeFocused()
  expect(errors).toEqual([])
})

test("a number without a picture, or pictures that are taken away, leave the page standing", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await open(page, { ...scene, demo: "link" })
  for (const wrong of [-1, 1.5, NaN]) {
    await page_(page, "setOpen", wrong)
    await page_(page, "setHere", 7)
    await expect(thumb(page, 6)).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await page_(page, "setHere", 0)
  }
  await page_(page, "setHere", 7)
  await page_(page, "setOpen", 40)
  await expect(page.getByRole("dialog", { name: /^Picture 7 of 7/ })).toBeVisible()
  // The last ones are deleted while it is open, and then all of them.
  await page_(page, "setHere", 3)
  await expect(page.getByRole("dialog", { name: /^Picture 3 of 3/ })).toBeVisible()
  await page_(page, "setHere", 0)
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(value(page)).toHaveText("40")
  expect(errors).toEqual([])
})

test("opened again while it still flies back, the picture is there", async ({ page }) => {
  await open(page, { ...scene, demo: "link" })
  await page_(page, "setHere", 7)
  await settled(page)
  await page.evaluate(async () => {
    const w = window as unknown as Record<string, (v: unknown) => void>
    w.setOpen!(null)
    await new Promise((done) => setTimeout(done, 150))
    w.setOpen!(2)
  })
  await page.waitForTimeout(600)
  await expect(page.getByRole("dialog", { name: /^Picture 3 of 7/ })).toBeVisible()
  expect((await picture(page).boundingBox())!.width).toBeGreaterThan(400)
  await expect(page.getByRole("button", { name: "Close" }).locator("xpath=ancestor::*[@data-chrome]")).toHaveCSS("opacity", "1")
})

test("on a page that runs from right to left, the small pictures and the arrow keys go the way the large ones do", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await thumb(page, 1).click()
  await settled(page)
  const strip = page.getByRole("group", { name: "All pictures" }), current = strip.locator("[aria-current]")
  const centre = async () => { await settled(page); const box = (await current.boundingBox())!; return box.x + box.width / 2 }
  expect(await centre()).toBeCloseTo(500, -1)
  const next = (await strip.getByRole("button").nth(2).boundingBox())!
  expect(next.x).toBeGreaterThan(500)
  await page.keyboard.press("ArrowRight")
  await expect(value(page)).toHaveText("2")
  expect(await centre()).toBeCloseTo(500, -1)
})
`;export{e as default};
