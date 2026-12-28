// The lines every component has to pass, over every scene it ships.
import fs from "node:fs"
import path from "node:path"
import { expect, expectAxeClean, expectBigTargets, expectNoOverflow, movingTime, open, test } from "../helpers"

const root = path.resolve(import.meta.dirname, "../..")
const only = process.env.HF_ONLY?.split(",")
const names = fs.readdirSync(path.join(root, "registry")).filter((n) => fs.existsSync(path.join(root, "registry", n, "demo.tsx")) && (!only || only.includes(n)))
const scenes = async (page: import("@playwright/test").Page, c: string) => {
  await open(page, { c })
  return page.evaluate(() => (window as unknown as { __scenes: string[] }).__scenes)
}

for (const c of names) {
  test.describe(c, () => {
    test("fits 320 px, and 200% zoom, in every scene", async ({ page }) => {
      for (const demo of await scenes(page, c)) {
        await open(page, { c, demo, width: 320, height: 640 })
        await expectNoOverflow(page)
        await page.setViewportSize({ width: 640, height: 400 })
        await page.addStyleTag({ content: "html{font-size:32px}" })
        await expectNoOverflow(page)
      }
    })
    test("axe finds nothing, light and dark, in every scene", async ({ page }) => {
      // A table of a thousand rows, six times. A slow machine needs longer than the usual twenty seconds.
      test.setTimeout(60_000)
      for (const demo of await scenes(page, c)) for (const dark of [false, true]) {
        await open(page, { c, demo, dark })
        await expectAxeClean(page)
      }
    })
    test("stays readable with difficult accents", async ({ page }) => {
      for (const accent of ["#facc15", "#a7f3d0", "#f5f5f5", "#0a0a0a"]) for (const dark of [false, true]) {
        await open(page, { c, accent, dark })
        await expectAxeClean(page)
      }
    })
    test("nothing performs on arrival: only what is still going on may move", async ({ page }) => {
      await open(page, { c })
      const once = await page.evaluate(() =>
        // A transition follows a state, and the page may be getting its data by now.
        document.getAnimations().filter((a) => !(a instanceof CSSTransition) && a.effect?.getComputedTiming().iterations !== Infinity && Number(a.effect?.getComputedTiming().duration) > 0).map((a) => (a as CSSAnimation).animationName ?? (a.effect as KeyframeEffect).target?.className).slice(0, 5))
      // Work that goes on by itself may have reached its next step by now.
      if (c !== "run-timeline") expect(once).toEqual([])
    })

    test("can be taken away in the middle of anything", async ({ page }) => {
      const errors: string[] = []
      page.on("pageerror", (e) => errors.push(e.message))
      await open(page, { c })
      // Whatever can be pressed or dragged is taken hold of, and gone the next moment.
      const count = Math.min(await page.locator("main :is(button, input, label, th, [role], [data-slot])").count(), 12)
      for (let i = 0; i < count; i += 3) {
        if (i) await open(page, { c })
        const box = await page.locator("main :is(button, input, label, th, [role], [data-slot])").nth(i).boundingBox()
        if (!box) continue
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        await page.mouse.down()
        await page.mouse.move(box.x + box.width / 2 + 24, box.y + box.height / 2 + 6, { steps: 3 })
        await page.evaluate(() => (window as unknown as { __remove: () => void }).__remove())
        await page.mouse.move(box.x + 90, box.y + 9)
        await page.mouse.up()
        await page.waitForTimeout(120)
      }
      expect(errors).toEqual([])
    })
    test("nothing moves on its own when motion is reduced", async ({ page }) => {
      await open(page, { c, reduced: true })
      await page.waitForTimeout(100)
      expect(await movingTime(page)).toBe(0)
    })
  })
}

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  for (const c of names) test(`${c}: targets are 44 px, inputs 16 px`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "pointer: coarse is only emulated in Chromium")
    for (const demo of await scenes(page, c)) {
      await open(page, { c, demo })
      await expectBigTargets(page)
      const tiny = await page.evaluate(() => [...document.querySelectorAll("input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=hidden]), textarea, select")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length)
      expect(tiny).toBe(0)
    }
  })
})
