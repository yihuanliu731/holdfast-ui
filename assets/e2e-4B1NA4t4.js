const e=`import type { Page } from "@playwright/test"
import { expect, open, test } from "../../tests/helpers"

const scene = { c: "segmented", demo: "one" }
const size = (page: Page) => page.getByRole("radiogroup", { name: "Size" })
const middle = async (page: Page, name: string) => {
  const box = (await size(page).locator("label", { hasText: new RegExp(\`^\${name}$\`) }).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test("the sheet can be dragged, and lands in the nearest option that can be chosen", async ({ page }) => {
  await open(page, scene)
  const from = await middle(page, "Small"), to = await middle(page, "Medium")
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x + 12, to.y, { steps: 6 })
  await expect(page.getByTestId("log")).toHaveText("")
  await page.waitForTimeout(100)
  await page.mouse.up()
  await expect(page.getByTestId("log")).toHaveText("m")
  // "Large" is disabled: whoever lets go over it gets the option next to it.
  const large = await middle(page, "Large")
  await page.mouse.move(to.x, to.y)
  await page.mouse.down()
  await page.mouse.move(large.x + 4, large.y, { steps: 6 })
  await page.waitForTimeout(100)
  await page.mouse.up()
  await expect(size(page).getByRole("radio", { name: "Large", exact: true })).not.toBeChecked()
  await expect(size(page).getByRole("radio", { checked: true })).toBeFocused()
})

test("Escape in the middle of a drag puts everything back", async ({ page }) => {
  await open(page, scene)
  const from = await middle(page, "Small"), to = await middle(page, "Extra large")
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 4 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(size(page).getByRole("radio", { name: "Small" })).toBeChecked()
  await expect(page.getByTestId("log")).toHaveText("")
  const place = async () => { const box = (await size(page).locator("[data-sheet]").boundingBox())!; return Math.abs(box.x + box.width / 2 - from.x) }
  await expect.poll(place).toBeLessThan(0.6)
})

test("works by keyboard alone: one stop for Tab, arrows choose and skip what is disabled", async ({ page, browserName }) => {
  await open(page, scene)
  // Safari only takes Tab to radio buttons when that is switched on in the system.
  if (browserName === "webkit") await size(page).getByRole("radio", { name: "Small" }).focus()
  else await page.keyboard.press("Tab")
  await expect(size(page).getByRole("radio", { name: "Small" })).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(size(page).getByRole("radio", { name: "Extra large" })).toBeChecked()
  await expect(size(page).getByRole("radio", { name: "Extra large" })).toBeFocused()
  await expect(page.getByTestId("log")).toHaveText("m,xl")
})

test("pressing the same option again and again reports it once", async ({ page }) => {
  await open(page, scene)
  const at = await middle(page, "Extra large")
  for (let i = 0; i < 5; i++) await page.mouse.click(at.x, at.y)
  await expect(page.getByTestId("log")).toHaveText("xl")
})

test("goes along with a form, and stays out of it without a name", async ({ page }) => {
  await open(page, scene)
  await size(page).locator("label", { hasText: "Medium" }).click()
  await page.locator("form").evaluate((form: HTMLFormElement) => form.requestSubmit())
  await expect(page.getByTestId("sent")).toHaveText("size=m")
})

test("with too many for the line, the chosen one is always in sight", async ({ page }) => {
  await open(page, { c: "segmented", demo: "many" })
  const box = (await page.getByRole("radiogroup").boundingBox())!
  const inSight = async (name: string) => { const cell = (await page.locator("label", { hasText: new RegExp(\`^\${name}$\`) }).boundingBox())!; return cell.x >= box.x && cell.x + cell.width <= box.x + box.width }
  expect(await inSight("Week 21")).toBe(true)
  await page.getByRole("radio", { checked: true }).focus()
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight")
  await expect.poll(() => inSight("Week 27")).toBe(true)
  // Dragged to the end and held there, the row goes on by itself.
  const left = async (what: string) => Math.round((await page.locator(what).boundingBox())!.x)
  await expect.poll(async () => (await left("[data-sheet]")) - (await left("label:has(:checked)"))).toBe(0)
  await page.waitForTimeout(400)
  const cell = (await page.locator("label", { hasText: "Week 27" }).boundingBox())!
  await page.mouse.move(cell.x + cell.width / 2, cell.y + 10)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width + 20, cell.y + 10, { steps: 4 })
  await expect.poll(() => inSight("Week 30")).toBe(true)
  await page.mouse.up()
  await expect(page.getByRole("radio", { name: "Week 30" })).toBeChecked()
})

test("the sheet stays under the hand on a page that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const from = await middle(page, "Small"), to = await middle(page, "Extra large")
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 6 })
  await expect.poll(async () => { const box = (await size(page).locator("[data-sheet]").boundingBox())!; return Math.abs(box.x + box.width / 2 - to.x) }).toBeLessThan(2)
  await page.waitForTimeout(100)
  await page.mouse.up()
  await expect(page.getByTestId("log")).toHaveText("xl")
})

test("on a page from right to left the arrows still go the way they point", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await size(page).getByRole("radio", { name: "Small" }).press("ArrowLeft")
  await expect(size(page).getByRole("radio", { name: "Medium" })).toBeChecked()
  await expect(size(page).getByRole("radio", { name: "Medium" })).toBeFocused()
  // Past the one that is disabled.
  await page.keyboard.press("ArrowLeft")
  await expect(size(page).getByRole("radio", { name: "Extra large" })).toBeChecked()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByTestId("log")).toHaveText("m,xl,m")
})

test("takes its name, hint and error from a form row, and a press on the name goes to it", async ({ page }) => {
  await open(page, { c: "segmented", demo: "form" })
  await page.getByText("Paper size").click()
  const group = page.getByRole("radiogroup", { name: "Paper size" })
  await expect(group.getByRole("radio", { name: "A3", exact: true })).toBeFocused()
  await expect(group.getByRole("radio", { name: "A3", exact: true })).toBeChecked()
  await expect(group).toHaveAttribute("aria-invalid", "true")
  await expect(group).toHaveAttribute("aria-required", "true")
  await expect(group).toHaveAccessibleDescription("The printer has both. A3 is used up.")
})
`;export{e as default};
