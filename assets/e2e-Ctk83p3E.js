const e=`import { expect, open, settled, test } from "../../tests/helpers"

const scene = { c: "trend-chart", demo: "one", width: 800, height: 600 }
const plot = "[data-slot=trend-plot]"

test("holds on to the nearest point, and its label stays inside at both ends", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator(plot).boundingBox())!, tip = page.locator("[data-slot=trend-tip]"), y = box.y + box.height / 2
  // 4 px beside the third point.
  await page.mouse.move(box.x + box.width * 0.2 + 4, y)
  await expect(tip).toContainText("Nov 3")
  await expect(tip).toContainText("120")
  await page.mouse.move(box.x + box.width * 0.5, y, { steps: 5 })
  await page.mouse.move(box.x + box.width - 2, y, { steps: 5 })
  await expect(tip).toContainText("Nov 11")
  await settled(page)
  const at = (await tip.boundingBox())!
  expect(at.x + at.width).toBeLessThanOrEqual(box.x + box.width + 1)
  // On the left of the line now, not over it.
  expect(at.x + at.width).toBeLessThan(box.x + box.width - 8)
})

test("a drag marks a stretch and writes how much it changed", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator(plot).boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width * 0.2, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.7, y, { steps: 6 })
  const sum = page.locator("[data-slot=trend-stretch]")
  await expect(sum).toContainText("Nov 3 to Nov 8")
  // 120 to 170, and 30 to 20.
  await expect(sum).toContainText("+42%")
  await expect(sum).toContainText("−33%")
  await expect(page.getByTestId("log")).toHaveText("")
  await page.mouse.up()
  await expect(page.getByTestId("log")).toHaveText("2026-11-03>2026-11-08")
})

test("Escape in the middle of a drag brings back what was marked before", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator(plot).boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width * 0.2, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.7, y, { steps: 6 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.locator("[data-slot=trend-stretch]")).toHaveCount(0)
  await expect(page.getByTestId("log")).toHaveText("")
})

test("points and stretches work by keyboard alone, and the focus stays in the chart", async ({ page }) => {
  await open(page, scene)
  const slider = page.getByRole("slider", { name: "Orders, point by point" })
  await page.keyboard.press("Tab")
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute("aria-valuetext", "Nov 11: Shop 200, App 30")
  await page.keyboard.press("ArrowLeft")
  await expect(slider).toHaveAttribute("aria-valuetext", "Nov 10: Shop 190, App 20")
  await page.keyboard.press("Shift+ArrowLeft")
  await page.keyboard.press("Shift+ArrowLeft")
  await expect(page.locator("[data-slot=trend-chart]").getByRole("status")).toHaveText("Nov 8 to Nov 10: Shop +12%, App ±0%")
  await page.keyboard.press("Escape")
  await expect(page.locator("[data-slot=trend-stretch]")).toHaveCount(0)
  await expect(slider).toBeFocused()
})

test("a line can be switched off, the axis closes in, and the last one never leaves an empty chart", async ({ page }) => {
  await open(page, scene)
  const shop = page.getByRole("button", { name: "Shop" }), app = page.getByRole("button", { name: "App" })
  await shop.click()
  await expect(shop).toHaveAttribute("aria-pressed", "false")
  const newest = () => page.locator("[data-end]").evaluate((dot) => dot.getBoundingClientRect().top)
  await settled(page)
  // 30 of 60 instead of 30 of 200.
  await expect.poll(newest).toBeLessThan((await page.locator(plot).boundingBox())!.y + 140)
  await app.click()
  await expect(shop).toHaveAttribute("aria-pressed", "true")
  await expect(app).toHaveAttribute("aria-pressed", "true")
})

test("another range moves the same days instead of drawing a new picture", async ({ page }) => {
  await open(page, { c: "trend-chart", width: 900, height: 600 })
  const path = page.locator("path[data-path=direct]"), before = await path.getAttribute("d")
  // Every shape on the way, however slow the machine is.
  await path.evaluate((element) => { const seen: string[] = []; Object.assign(window, { seen }); new MutationObserver(() => seen.push(element.getAttribute("d")!)).observe(element, { attributeFilter: ["d"] }) })
  const seen = () => page.evaluate(() => [...new Set((window as unknown as { seen: string[] }).seen)])
  await page.locator("[data-range='90']").click()
  await expect.poll(async () => (await seen()).length).toBeGreaterThan(3)
  expect(await seen()).not.toContain(before)
  // Pressing on in the middle of it ends where the last press wanted to go.
  await page.locator("[data-range='7']").click()
  await page.locator("[data-range='30']").click()
  await expect.poll(() => path.getAttribute("d")).toBe(before)
})

test("gives a screen reader the same numbers as a table", async ({ page }) => {
  await open(page, scene)
  const table = page.getByRole("table", { name: "Orders" })
  await expect(table.getByRole("row")).toHaveCount(12)
  await expect(table.getByRole("row", { name: /Nov 4/ })).toContainText("no data")
})

test("a drag that is taken back with Escape leaves the page with the stretch that is on the screen", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator(plot).boundingBox())!, y = box.y + box.height / 2, log = page.getByTestId("log"), sum = page.locator("[data-slot=trend-stretch]")
  await page.mouse.move(box.x + box.width * 0.2, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.7, y, { steps: 6 })
  await page.mouse.up()
  await expect(log).toHaveText("2026-11-03>2026-11-08")
  await page.mouse.move(box.x + box.width * 0.4, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.9, y, { steps: 6 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(sum).toContainText("Nov 3 to Nov 8")
  await expect(log).toHaveText(/(^|,)2026-11-03>2026-11-08$/)
  // A press without a drag lets it go, and says so once.
  await page.mouse.click(box.x + box.width * 0.5, y)
  await expect(sum).toHaveCount(0)
  await expect(log).toHaveText(/2026-11-03>2026-11-08,none$/)
})

test("on a page that runs from right to left, time still runs to the right", async ({ page }) => {
  await open(page, { ...scene, demo: "rtl" })
  const box = (await page.locator(plot).boundingBox())!, tip = page.locator("[data-slot=trend-tip]"), y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width * 0.2 + 4, y)
  await expect(tip).toContainText("Nov 3")
  await page.mouse.move(5, 5)
  const slider = page.getByRole("slider")
  await slider.focus()
  await page.keyboard.press("Home")
  await page.keyboard.press("ArrowRight")
  await expect(slider).toHaveAttribute("aria-valuetext", /^Nov 2:/)
  // The numbers stand beside the lines, not on them, and on the left.
  const ticks = await page.locator(plot).locator(".right-full").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().right))
  expect(Math.max(...ticks)).toBeLessThanOrEqual(box.x)
})

test("days with the same name are told apart: a stretch stays where it was marked", async ({ page }) => {
  await open(page, { ...scene, demo: "repeated" })
  const box = (await page.locator(plot).boundingBox())!, y = box.y + box.height / 2, x = (i: number) => box.x + (box.width * i) / 13
  await page.mouse.move(x(8), y)
  await page.mouse.down()
  await page.mouse.move(x(12), y, { steps: 6 })
  await page.mouse.up()
  // 180 to 220, in the second week.
  await expect(page.locator("[data-slot=trend-stretch]")).toContainText("+22%")
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(15)
})

test("in steps, a value holds until the next one, and no slope is made up", async ({ page }) => {
  await open(page, { ...scene, demo: "steps" })
  const lines = await page.locator(\`\${plot} path\`).evaluateAll((all) => all.map((p) => p.getAttribute("d") ?? "").filter((d) => d.includes("H")))
  expect(lines.length).toBeGreaterThan(1)
  for (const d of lines) expect(d).not.toContain("C")
  const box = (await page.locator(plot).boundingBox())!, tip = page.locator("[data-slot=trend-tip]")
  await page.mouse.move(box.x + box.width * 0.6 + 3, box.y + box.height / 2)
  await expect(tip).toContainText("100")
  await expect(tip).toContainText("90")
})
`;export{e as default};
