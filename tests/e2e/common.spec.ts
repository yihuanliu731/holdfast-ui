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
      const tiny = await page.evaluate(() => [...document.querySelectorAll("input:not([type=checkbox],[type=radio],[type=hidden]), textarea, select")].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length)
      expect(tiny).toBe(0)
    }
  })
})
