const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "compare-slider", demo: "one" }
const at = (page: import("@playwright/test").Page) => page.locator("[data-slot=compare-slider]").evaluate((e) => Number((e as HTMLElement).style.getPropertyValue("--at")))
const middle = async (page: import("@playwright/test").Page) => {
  const box = (await page.locator("[data-slot=compare-slider]").boundingBox())!
  return { ...box, x0: box.x, y0: box.y + box.height / 2 }
}

test("the seam follows the hand, and reports once when it lets go", async ({ page }) => {
  await open(page, scene)
  const { x0, y0, width } = await middle(page)
  await page.mouse.move(x0 + width * 0.4, y0)
  await page.mouse.down()
  await page.mouse.move(x0 + width * 0.75, y0, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("75")
  await expect.poll(() => at(page)).toBeCloseTo(75, 0)
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.mouse.move(x0 + width + 300, y0, { steps: 3 })
  await expect(page.getByTestId("value")).toHaveText("100")
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("100")
})

test("Escape in the middle of a drag puts the seam back", async ({ page }) => {
  await open(page, scene)
  const { x0, y0, width } = await middle(page)
  await page.mouse.move(x0 + width * 0.4, y0)
  await page.mouse.down()
  await page.mouse.move(x0 + width * 0.8, y0, { steps: 4 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("40")
  await expect(page.getByTestId("saved")).toHaveText("")
  await expect.poll(() => at(page)).toBeCloseTo(40, 0)
})

test("works by keyboard alone, and says how much of each is shown", async ({ page }) => {
  await open(page, scene)
  const slider = page.getByRole("slider", { name: "Harbour" })
  await slider.focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByTestId("value")).toHaveText("41")
  await expect(slider).toHaveAttribute("aria-valuetext", "41% before, 59% after")
  await page.keyboard.press("End")
  await expect(page.getByTestId("saved")).toHaveText("41,100")
  await expect(slider).toBeFocused()
})

test("a double click brings the seam back to the middle", async ({ page }) => {
  await open(page, scene)
  const { x0, y0, width } = await middle(page)
  await page.mouse.dblclick(x0 + width * 0.2, y0)
  await expect(page.getByTestId("value")).toHaveText("50")
  await expect.poll(() => at(page)).toBeCloseTo(50, 1)
})

test("a word steps aside when the seam comes close to it", async ({ page }) => {
  await open(page, scene)
  const word = page.getByText("Before", { exact: true })
  await expect(word).toHaveCSS("opacity", "1")
  await page.getByRole("slider").press("Home")
  await expect(word).toHaveCSS("opacity", "0")
  await expect(page.getByText("After", { exact: true })).toHaveCSS("opacity", "1")
})

test("from top to bottom, the arrow keys move the seam the way they point", async ({ page }) => {
  await open(page, { ...scene, demo: "vertical" })
  const slider = page.getByRole("slider")
  await slider.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("41")
  await slider.press("ArrowUp")
  await slider.press("ArrowUp")
  await expect(page.getByTestId("saved")).toHaveText("41,40,39")
  const { x0, y0, height } = await middle(page)
  await page.mouse.move(x0 + 40, y0)
  await page.mouse.down()
  await page.mouse.move(x0 + 40, y0 + height * 0.3, { steps: 4 })
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("80")
})

test("a value that changed somewhere else is not saved when Tab only passes by", async ({ page }) => {
  await open(page, { ...scene, demo: "capped" })
  await page.getByRole("button", { name: "Set to 30" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("30")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("slider")).toBeFocused()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Shift+Tab")
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.keyboard.press("ArrowRight")
  await expect(page.getByTestId("saved")).toHaveText("31")
})

test("what the page does not accept is neither shown nor saved", async ({ page }) => {
  await open(page, { ...scene, demo: "capped" })
  const { x0, y0, width } = await middle(page)
  await page.mouse.move(x0 + width * 0.4, y0)
  await page.mouse.down()
  await page.mouse.move(x0 + width * 0.9, y0, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("60")
  await expect.poll(() => at(page)).toBeCloseTo(60, 0)
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("60")
  const slider = page.getByRole("slider")
  await slider.press("End")
  await slider.press("End")
  await expect(page.getByTestId("value")).toHaveText("60")
  await expect(page.getByTestId("saved")).toHaveText("60")
})

test("on a page that runs from right to left, the arrow keys still move the seam the way they point", async ({ page }) => {
  await open(page, { ...scene, demo: "rtl" })
  const slider = page.getByRole("slider"), before = await at(page)
  await slider.press("ArrowRight")
  await expect(page.getByTestId("value")).toHaveText("41")
  await expect.poll(() => at(page)).toBeGreaterThan(before + 0.9)
  await slider.press("ArrowLeft")
  await slider.press("ArrowLeft")
  await expect(page.getByTestId("value")).toHaveText("39")
  // And the grip keeps its two arrows on their own sides.
  const sides = await page.locator("[data-slot=compare-slider] svg").evaluateAll((all) => all.map((svg) => svg.getBoundingClientRect().left))
  expect(sides[0]).toBeLessThan(sides[1]!)
})

test("your own ref and handlers work next to the ones inside", async ({ page }) => {
  await open(page, { ...scene, demo: "heard" })
  const { x0, y0, width } = await middle(page)
  await page.mouse.move(x0 + width * 0.5, y0)
  await page.mouse.down()
  await page.mouse.move(x0 + width * 0.8, y0, { steps: 4 })
  await page.mouse.up()
  await expect(page.getByTestId("heard")).toHaveText("compare-slider,80")
  await page.waitForTimeout(600)
  await page.mouse.dblclick(x0 + width * 0.8, y0)
  await expect(page.getByTestId("heard")).toHaveText("compare-slider,80,compare-slider,compare-slider,twice,50")
})
`;export{e as default};
