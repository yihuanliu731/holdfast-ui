const e=`import { expect, open, settled, test } from "../../tests/helpers"

const scene = { c: "activity-grid", demo: "one", width: 900, height: 500 }
const day = (page: import("@playwright/test").Page, name: string) => page.getByRole("gridcell", { name: new RegExp(name) })
const middle = async (cell: import("@playwright/test").Locator) => {
  const box = (await cell.boundingBox())!
  return [box.x + box.width / 2, box.y + box.height / 2] as const
}

test("the label goes from day to day without going out between two of them", async ({ page }) => {
  await open(page, scene)
  const tip = page.locator("[data-slot=activity-tip]")
  const [x, y] = await middle(day(page, "December 14, 2026")), [x2, y2] = await middle(day(page, "December 16, 2026"))
  await page.mouse.move(x, y)
  await expect(tip).toContainText("3 times")
  await expect(tip).toHaveCSS("opacity", "1")
  for (let i = 0; i <= 20; i++) {
    await page.mouse.move(x + ((x2 - x) * i) / 20, y + ((y2 - y) * i) / 20)
    expect(Number(await tip.evaluate((e) => getComputedStyle(e).opacity))).toBe(1)
  }
  await expect(tip).toContainText("1 time")
})

test("two clicks choose the days between them, and a click on a single one lets go", async ({ page }) => {
  await open(page, scene)
  await day(page, "December 16, 2026").click()
  await expect(page.getByTestId("value")).toHaveText("2026-12-16 to 2026-12-16")
  await day(page, "December 14, 2026").click()
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-16")
  await expect(page.locator("[data-slot=activity-grid]").getByRole("status")).toHaveText("Dec 14 – Dec 16 (3 days), 4 times")
  await day(page, "December 22, 2026").click()
  await day(page, "December 22, 2026").click()
  await expect(page.getByTestId("value")).toHaveText("none")
})

test("a drag adds up the days under it, and Escape brings back the choice before", async ({ page }) => {
  await open(page, scene)
  const [x, y] = await middle(day(page, "December 14, 2026")), [x2, y2] = await middle(day(page, "December 22, 2026"))
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x2, y2, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-22")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-22")
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 60, y, { steps: 5 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-22")
})

test("one stop for Tab, arrows for days and weeks, Enter to choose", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  await expect(day(page, "December 24, 2026")).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(day(page, "December 23, 2026")).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(day(page, "December 16, 2026: 1 time")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("2026-12-16 to 2026-12-16")
  await page.keyboard.press("Shift+ArrowUp")
  await expect(page.getByTestId("value")).toHaveText("2026-12-15 to 2026-12-16")
  await page.keyboard.press("Escape")
  await expect(page.getByTestId("value")).toHaveText("none")
  await expect(day(page, "December 15, 2026")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.locator("[role=gridcell]:focus")).toHaveCount(0)
})

test("begins with the newest days where it is too narrow for all of them", async ({ page }) => {
  await open(page, { c: "activity-grid", width: 390, height: 600 })
  await settled(page)
  await expect(day(page, "December 24, 2026")).toBeInViewport()
  await expect(day(page, "January 5, 2026")).not.toBeInViewport()
})

test("a drag is saved once, when the hand lets go, and with Shift and the arrows when the key does", async ({ page }) => {
  await open(page, scene)
  const saved = page.getByTestId("saved")
  const [x, y] = await middle(day(page, "December 14, 2026")), [x2, y2] = await middle(day(page, "December 22, 2026"))
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x2, y2, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-22")
  await expect(saved).toHaveText("")
  await page.mouse.up()
  await expect(saved).toHaveText("2026-12-14 to 2026-12-22")
  // Taken back with Escape, there is nothing to save.
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 60, y, { steps: 5 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(saved).toHaveText("2026-12-14 to 2026-12-22")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Shift+Tab")
  await expect(saved).toHaveText("2026-12-14 to 2026-12-22")
  await page.getByRole("gridcell").and(page.locator("[tabindex='0']")).press("Enter")
  await page.keyboard.down("Shift")
  await page.keyboard.down("ArrowUp")
  await page.keyboard.down("ArrowUp")
  await expect(page.getByTestId("value")).toHaveText("2026-12-12 to 2026-12-14")
  await expect(saved).toHaveText("2026-12-14 to 2026-12-22, 2026-12-14 to 2026-12-14")
  await page.keyboard.up("ArrowUp")
  await page.keyboard.up("Shift")
  await expect(saved).toHaveText("2026-12-14 to 2026-12-22, 2026-12-14 to 2026-12-14, 2026-12-12 to 2026-12-14")
})

test("on a page that runs from right to left, the day that is pressed is the day that is chosen", async ({ page }) => {
  await open(page, { ...scene, demo: "rtl" })
  await day(page, "December 15, 2026").click()
  await expect(page.getByTestId("value")).toHaveText("2026-12-15 to 2026-12-15")
  await expect(page.locator("[data-slot=activity-tip]")).toContainText("Dec 15")
  // A week later lies to the right, for the arrow keys as well as for the eye.
  await page.keyboard.press("Tab")
  await page.keyboard.press("Shift+Tab")
  const now = page.locator("[role=gridcell]:focus"), before = (await now.boundingBox())!
  await page.keyboard.press("ArrowRight")
  await expect(day(page, "December 22, 2026")).toBeFocused()
  await settled(page)
  expect((await now.boundingBox())!.x).toBeGreaterThan(before.x)
})

test("after the choice was cleared somewhere else, the next click begins a new one", async ({ page }) => {
  await open(page, scene)
  await day(page, "December 22, 2026").click()
  await page.getByRole("button", { name: "Clear" }).click()
  await day(page, "December 14, 2026").click()
  await expect(page.getByTestId("value")).toHaveText("2026-12-14 to 2026-12-14")
})

test("disabled, the days can be read but not chosen", async ({ page }) => {
  await open(page, scene)
  await day(page, "December 16, 2026").click()
  await page.getByRole("button", { name: "Lock" }).click()
  await expect(page.getByRole("grid")).toHaveAttribute("aria-disabled", "true")
  const [x, y] = await middle(day(page, "December 14, 2026")), [x2, y2] = await middle(day(page, "December 22, 2026"))
  await page.mouse.click(x, y)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x2, y2, { steps: 5 })
  await page.mouse.up()
  await expect(page.locator("[data-slot=activity-tip]")).toContainText("7 times")
  await day(page, "December 16, 2026").focus()
  for (const key of ["ArrowUp", "Enter", "Shift+ArrowUp", "Escape"]) await page.keyboard.press(key)
  await expect(page.getByTestId("value")).toHaveText("2026-12-16 to 2026-12-16")
  await expect(page.getByTestId("saved")).toHaveText("2026-12-16 to 2026-12-16")
})
`;export{e as default};
