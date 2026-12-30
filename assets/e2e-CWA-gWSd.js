const e=`import { expect, hammer, open, settled, test } from "../../tests/helpers"

const scene = { c: "usage-meter", demo: "one", width: 700, height: 500 }

test("pointing at a part, on the bar or on its name, shows its number", async ({ page }) => {
  await open(page, scene)
  const meter = page.locator("[data-slot=usage-meter]"), bar = (await page.getByRole("meter").boundingBox())!, number = meter.locator("p").first()
  await expect(number).toContainText("70")
  await page.mouse.move(bar.x + bar.width * 0.55, bar.y + bar.height / 2)
  await expect(number).toContainText("30")
  await expect(number).toContainText("Videos")
  await page.locator("[data-part=photos]").hover()
  await expect(number).toContainText("40")
  await expect(number).toContainText("Photos")
  await page.mouse.move(5, 5)
  await expect(number).toContainText("70")
})

test("says in words when little is left and when it is too much, not only in colour", async ({ page }) => {
  await open(page, scene)
  const status = page.locator("[data-slot=usage-meter]").getByRole("status"), more = page.getByRole("button", { name: /Add 20 GB/ })
  await expect(status).toHaveText("30 GB left")
  await more.click()
  await expect(status).toHaveText("Only 10 GB left")
  await more.click()
  await expect(status).toHaveText("10 GB over the limit")
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuetext", "110 GB of 100 GB, 10 GB over the limit")
})

test("past the limit the bar comes out of its frame, by the same little piece however much it is", async ({ page }) => {
  await open(page, { c: "usage-meter", demo: "over", width: 700, height: 500 })
  await settled(page)
  const frame = (await page.locator("[data-slot=usage-meter]").boundingBox())!
  const piece = (await page.getByRole("meter").locator("[data-over]").boundingBox())!
  expect(piece.x + piece.width).toBeGreaterThan(frame.x + frame.width + 3)
  expect(piece.x + piece.width).toBeLessThan(frame.x + frame.width + 16)
})

test("works by keyboard alone: the focus lifts a part out, Enter opens it once, and the focus stays", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  await expect(page.locator("[data-part=photos]")).toHaveAttribute("data-seen", "on")
  await page.keyboard.press("Tab")
  await expect(page.locator("[data-part=videos]")).toHaveAttribute("data-seen", "on")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("videos")
  await expect(page.getByRole("button", { name: /Videos/ })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.locator("[data-seen=on]")).toHaveCount(0)
})

test("quick changes one after the other end at the right number", async ({ page }) => {
  await open(page, scene)
  await hammer(page, page.getByRole("button", { name: /Add 20 GB/ }), 4)
  await expect(page.locator("[data-slot=usage-meter]").getByRole("status")).toHaveText("50 GB over the limit")
  await expect(page.locator("[data-part=photos]")).toContainText("120 GB")
})

test("on a page that runs from right to left, the part under the pointer is the one that is drawn there", async ({ page }) => {
  await open(page, { c: "usage-meter", demo: "rtl", width: 700, height: 800 })
  for (const [i, ink] of [".bg-chart-1", ".bg-chart-2"].entries()) for (const meter of await page.locator("[data-slot=usage-meter]").all()) {
    const pieces = await meter.getByRole("meter").locator(ink).evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })))
    const middle = pieces[Math.floor(pieces.length / 2)]!
    await page.mouse.move(middle.x, middle.y, { steps: 3 })
    await expect(meter.locator("p").first()).toContainText(["Photos", "Videos"][i]!)
  }
})
`;export{e as default};
