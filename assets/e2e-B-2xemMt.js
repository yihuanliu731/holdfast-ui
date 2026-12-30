const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "stat-tile", demo: "one" }

test("sliding along the line takes the number, the date and the comparison to that day", async ({ page }) => {
  await open(page, scene)
  const tile = page.locator("[data-slot=stat-tile]"), line = (await tile.locator("svg[viewBox='0 0 100 100']").first().boundingBox())!, y = line.y + line.height / 2
  await expect(tile).toContainText("worse than last week")
  await page.mouse.move(line.x + 1, y)
  await expect(tile).toContainText("18")
  await expect(tile).toContainText("better than last week")
  await page.mouse.move(line.x + line.width * 0.4, y)
  await expect(tile).toContainText("same as last week")
  // Off the line: the latest number again.
  await page.mouse.move(line.x, line.y - 300)
  await expect(tile).toContainText("26")
  await expect(tile).toContainText("worse than last week")
})

test("says good or bad in words, and up is not always good", async ({ page }) => {
  await open(page, scene)
  const tile = page.getByRole("group", { name: "Open tickets" })
  // 26 open tickets after 20: more, and that is bad news.
  await expect(tile).toContainText("up")
  await expect(tile).toContainText("30%")
  await expect(tile).toContainText("worse than last week")
})

test("goes from day to day by keyboard alone, and back to today with Escape", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  const slider = page.getByRole("slider", { name: "Open tickets, day by day" })
  await expect(slider).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(slider).toHaveAttribute("aria-valuetext", /30/)
  await page.keyboard.press("Home")
  await expect(slider).toHaveAttribute("aria-valuetext", /18/)
  await page.keyboard.press("Escape")
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute("aria-valuetext", /26/)
})

test("a day without a value breaks the line and says so", async ({ page }) => {
  await open(page, scene)
  const tile = page.locator("[data-slot=stat-tile]"), line = tile.locator("svg[viewBox='0 0 100 100']").first(), box = (await line.boundingBox())!
  const d = await line.locator("path").last().getAttribute("d")
  expect(d!.match(/M/g)).toHaveLength(2)
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2)
  await expect(tile).toContainText("Not measured that day")
})

test("in a row, every tile goes to the same day", async ({ page }) => {
  await open(page, { c: "stat-tile" })
  const tiles = page.locator("[data-slot=stat-tile]"), box = (await tiles.first().locator("svg[viewBox='0 0 100 100']").first().boundingBox())!
  await page.mouse.move(box.x + 1, box.y + box.height / 2)
  for (let i = 0; i < 4; i++) await expect(tiles.nth(i)).toContainText("Nov 25")
})

test("keeps its size from loading to the first number", async ({ page }) => {
  await open(page, { c: "stat-tile", demo: "arriving" })
  const tile = page.locator("[data-slot=stat-tile]"), before = await tile.boundingBox()
  await expect(tile).toHaveAttribute("aria-busy", "true")
  await page.getByTestId("arrive").evaluate((button: HTMLElement) => button.click())
  await expect(tile).toContainText("386")
  expect((await tile.boundingBox())!.height).toBe(before!.height)
})

test("points with the same name are told apart, and the arrow keys reach every one of them", async ({ page }) => {
  await open(page, { c: "stat-tile", demo: "twice" })
  const slider = page.getByRole("slider", { name: "Visitors, day by day" }), seen: string[] = []
  await slider.focus()
  await page.keyboard.press("Home")
  for (let i = 0; i < 6; i++) {
    seen.push((await slider.getAttribute("aria-valuetext"))!)
    await page.keyboard.press("ArrowRight")
  }
  expect(seen).toEqual(["8:00: 10", "12:00: 11", "16:00: 12", "8:00: 13", "12:00: 14", "16:00: 15"])
  // The others go to the same one, and where the name stands only once, to that.
  await page.keyboard.press("ArrowLeft")
  await expect(page.getByRole("slider", { name: "Orders, day by day" })).toHaveAttribute("aria-valuetext", "12:00: 54")
  await expect(page.getByRole("slider", { name: "Today only, day by day" })).toHaveAttribute("aria-valuetext", "12:00: 91")
})

test("on a page that runs from right to left, numbers read as they are and time runs to the right", async ({ page }) => {
  await open(page, { c: "stat-tile", demo: "rtl" })
  const tile = page.locator("[data-slot=stat-tile]").first(), slider = tile.getByRole("slider")
  // $48,290: every sign further to the right than the one before.
  const signs = await tile.locator(".text-3xl [data-char], .text-3xl [data-strip]").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().left))
  expect(signs.length).toBeGreaterThan(6)
  expect([...signs].sort((a, b) => a - b)).toEqual(signs)
  await slider.focus()
  await page.keyboard.press("Home")
  await page.keyboard.press("ArrowRight")
  await expect(slider).toHaveAttribute("aria-valuetext", /^Nov\\s+26/)
})
`;export{e as default};
