const t=`import { expect, open, test } from "../../tests/helpers"
import type { Page } from "@playwright/test"

const tones = ["success", "warning", "danger", "info", "progress", "neutral"]
const first = (page: Page, tone: string) => page.locator(\`[data-tone=\${tone}]\`).first()

test("gives each of the six tones an icon of its own shape", async ({ page }) => {
  await open(page, { c: "status-tag" })
  const shapes = await Promise.all(tones.map((tone) => first(page, tone).locator("svg").innerHTML()))
  expect(new Set(shapes).size).toBe(6)
})

test("reads the direction of a trend aloud, whatever the tone says", async ({ page }) => {
  for (const [locale, up, down, [revenue, errors, latency, members]] of [["en", "up", "down", ["revenue", "errors", "latency", "members"]], ["zh", "上升", "下降", ["收入", "错误", "延迟", "成员"]]] as const) {
    await open(page, { c: "status-tag", locale })
    const tag = (text: string) => page.locator("[data-tone]", { hasText: text })
    for (const [text, word] of [[revenue, up], [errors, up], [latency, down], [members, down]]) {
      await expect(tag(text)).toMatchAriaSnapshot(\`- text: /\${word} /\`)
    }
    await expect(tag(revenue).locator("svg")).toHaveCount(2)
    await expect(tag(errors).locator("[data-trend=up]")).toHaveCount(1)
    await expect(tag(members).locator("svg")).toHaveCount(1)
  }
})

test("stops the progress icon when motion is reduced", async ({ page }) => {
  const icon = first(page, "progress").locator("svg")
  const animation = () => icon.evaluate((e) => getComputedStyle(e).animationName)
  await open(page, { c: "status-tag" })
  expect(await animation()).toBe("spin")
  await open(page, { c: "status-tag", reduced: true })
  expect(await animation()).toBe("none")
})

test("keeps 4.5 to 1 contrast on its own background, light and dark, on page and card", async ({ page }) => {
  for (const dark of [false, true]) {
    await open(page, { c: "status-tag", dark })
    // Painted on a canvas, so that translucent and oklab() colours are resolved by the browser itself.
    const ratios = await page.evaluate(() => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!
      const paint = (layers: string[]) => {
        for (const layer of layers) { canvas.fillStyle = layer; canvas.fillRect(0, 0, 1, 1) }
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3)
      }
      const light = (rgb: number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
      return [...document.querySelectorAll("[data-tone]")].map((tag) => {
        const layers: string[] = []
        for (let e: Element | null = tag; e; e = e.parentElement) layers.unshift(getComputedStyle(e).backgroundColor)
        const back = light(paint(["#fff", ...layers]))
        const fore = light(paint([getComputedStyle(tag).color]))
        return { tag: \`\${tag.getAttribute("data-tone")} \${tag.textContent}\`, ratio: (Math.max(back, fore) + 0.05) / (Math.min(back, fore) + 0.05) }
      })
    })
    expect(ratios.length).toBeGreaterThan(12)
    expect(ratios.filter((r) => r.ratio < 4.5)).toEqual([])
  }
})
`;export{t as default};
