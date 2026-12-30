const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "color-picker", demo: "one", height: 900 }
type Page = import("@playwright/test").Page
const plane = async (page: Page) => (await page.locator("[data-plane]").boundingBox())!
const drop = (page: Page) => page.evaluate(() => { const drop = document.querySelector<HTMLElement>("[data-drop]")!; return { left: drop.offsetLeft, top: drop.offsetTop } })

test("the drop follows the hand into the corners, and reports once when it lets go", async ({ page }) => {
  await open(page, scene)
  const box = await plane(page)
  await page.mouse.move(box.x + 60, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width + 80, box.y - 80, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("#0080ffff")
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.mouse.move(box.x - 50, box.y - 50, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("#ffffffff")
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("#ffffffff")
})

test("Escape in the middle of a drag puts the old colour back", async ({ page }) => {
  await open(page, scene)
  const box = await plane(page)
  await page.mouse.move(box.x + 60, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + 160, box.y + 120, { steps: 5 })
  await expect(page.getByTestId("value")).not.toHaveText("#4080c0")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("#4080c0ff")
  await expect(page.getByTestId("saved")).toHaveText("")
})

test("says whether white or black text reads better, with the ratio of WCAG", async ({ page }) => {
  await open(page, scene)
  const picker = page.locator("[data-slot=color-picker]"), field = page.getByRole("textbox", { name: "Hex value" })
  await field.fill("#767676")
  await field.press("Enter")
  await expect(picker).toContainText("Black reads better, 4.62:1, AA")
  await field.fill("rgb(255, 204, 0)")
  await field.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("#ffcc00ff")
  await expect(picker).toContainText("Black reads better, 13.88:1, AAA")
  await field.fill("#1a3")
  await field.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("#11aa33ff")
  await field.fill("#000080")
  await field.press("Enter")
  await expect(picker).toContainText("White reads better, 16:1, AAA")
})

test("works by keyboard alone, and keeps the hue on the way through black", async ({ page, browserName }) => {
  await open(page, scene)
  // Safari goes to everything that is not text with Option and Tab.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await page.keyboard.press(tab)
  const saturation = page.getByRole("slider", { name: "Saturation" }), brightness = page.getByRole("slider", { name: "Brightness" })
  await expect(saturation).toBeFocused()
  await page.keyboard.press("Shift+ArrowRight")
  await expect(saturation).toHaveAttribute("aria-valuetext", "77%")
  await page.keyboard.press("ArrowDown")
  await expect(brightness).toBeFocused()
  await expect(brightness).toHaveAttribute("aria-valuetext", "74%")
  for (let i = 0; i < 8; i++) await page.keyboard.press("PageDown")
  await expect(page.getByTestId("value")).toHaveText("#000000ff")
  await page.keyboard.press("PageUp")
  await expect(page.getByTestId("value")).toHaveText("#06101aff")
  await page.keyboard.press(tab)
  await expect(page.getByRole("slider", { name: "Hue" })).toBeFocused()
  await expect(page.getByRole("slider", { name: "Hue" })).toHaveAttribute("aria-valuetext", "210°")
})

test("a preset sends the drop over in a straight line, and pressing it again changes nothing", async ({ page }) => {
  await open(page, scene)
  const from = await drop(page)
  await page.evaluate(() => {
    const seen: number[][] = [], drop = document.querySelector<HTMLElement>("[data-drop]")!
    const look = () => { seen.push([drop.offsetLeft, drop.offsetTop]); requestAnimationFrame(look) }
    look()
    Object.assign(window, { seen })
  })
  await page.getByRole("button", { name: "Black" }).click()
  await expect(page.getByTestId("value")).toHaveText("#000000ff")
  await expect.poll(async () => (await drop(page)).top).toBe(146)
  await page.getByRole("button", { name: "Yellow" }).click({ clickCount: 3 })
  await expect.poll(async () => (await drop(page)).top).toBe(14)
  await expect(page.getByTestId("saved")).toHaveText("#000000ff,#ffcc00ff")
  const seen = await page.evaluate(() => (window as unknown as { seen: [number, number][] }).seen), last = seen.at(-1)!
  // On the way up every point lies on the line from black to yellow, give or take the rounding.
  const way = seen.slice(seen.findLastIndex(([, top]) => top === 146)), start = way[0]!
  for (const [left, top] of way) expect(Math.abs((left - start[0]) * (last[1] - start[1]) - (top - start[1]) * (last[0] - start[0])) / Math.hypot(last[0] - start[0], last[1] - start[1])).toBeLessThan(2)
  expect(way.length).toBeGreaterThan(5)
  expect(from).not.toEqual(last)
})

test("text that is no colour stays there to be put right", async ({ page }) => {
  await open(page, scene)
  const field = page.getByRole("textbox", { name: "Hex value" })
  await field.fill("sky blue")
  await field.press("Enter")
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveValue("sky blue")
  await field.press("Escape")
  await expect(field).toHaveValue("#4080C0FF")
  await expect(page.getByTestId("value")).toHaveText("#4080c0")
})

test("in the popover, Escape ends the drag first, then closes and gives the focus back", async ({ page }) => {
  await open(page, { c: "color-picker", demo: "field", height: 700 })
  const button = page.getByRole("combobox", { name: "Accent" })
  await expect(button).toHaveText("#4080C0")
  await button.press("Enter")
  await expect(page.getByRole("slider", { name: "Saturation" })).toBeFocused()
  await page.waitForTimeout(250)
  const box = await plane(page)
  await page.mouse.move(box.x + 60, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + 120, box.y + 90, { steps: 3 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("#4080c0")
  await expect(page.getByRole("dialog", { name: "Accent" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(button).toBeFocused()
})

test("Tab past it saves nothing, also after the colour was changed from outside", async ({ page, browserName }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Change it from outside" }).click()
  await expect(page.getByTestId("value")).toHaveText("#40c080")
  const hue = page.getByRole("slider", { name: "Hue" }), saturation = page.getByRole("slider", { name: "Saturation" })
  await hue.focus()
  await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab")
  // Safari does not go back to a slider this way. The keys come up on it all the same.
  if (browserName === "webkit") { await saturation.focus(); await page.keyboard.press("Shift") }
  await expect(saturation).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(page.getByTestId("saved")).toHaveText("")
  await saturation.press("ArrowRight")
  await expect(page.getByTestId("saved")).not.toHaveText("")
})

test("a colour the page does not take is neither shown nor saved", async ({ page }) => {
  await open(page, { c: "color-picker", demo: "refused", height: 900 })
  const box = await plane(page), field = page.getByRole("textbox", { name: "Hex value" })
  await page.getByRole("button", { name: "Yellow" }).click()
  await page.mouse.move(box.x + 60, box.y + 60)
  await page.mouse.down()
  await page.mouse.move(box.x + 160, box.y + 120, { steps: 5 })
  await page.mouse.up()
  await field.fill("#123456")
  await field.press("Enter")
  await page.getByRole("slider", { name: "Hue" }).press("ArrowRight")
  await expect(field).toHaveValue("#4080C0")
  await expect(page.getByTestId("saved")).toHaveText("")
})

test("the right arrow goes to the right on every page, and the drop stays under the hand on one that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const hue = page.getByRole("slider", { name: "Hue" })
  await hue.press("ArrowRight")
  await expect(hue).toHaveAttribute("aria-valuetext", "211°")
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const box = await plane(page)
  await page.mouse.move(box.x + 60, box.y + 40)
  await page.mouse.down()
  // 14 px at each edge belong to the drop, 7 on the screen.
  await page.mouse.move(box.x + 7 + (box.width - 14) * 0.1, box.y + 7 + (box.height - 14) * 0.2, { steps: 4 })
  await expect(page.getByRole("slider", { name: "Saturation" })).toHaveAttribute("aria-valuetext", "10%")
  await expect(page.getByRole("slider", { name: "Brightness" })).toHaveAttribute("aria-valuetext", "80%")
  await page.mouse.up()
})

test("takes its name, hint and error from a form row, and a press on the name goes to it", async ({ page }) => {
  await open(page, { c: "color-picker", demo: "form", height: 900 })
  // The field is a button, and a press on its name is a press on it.
  await page.locator("label", { hasText: "Paper" }).click()
  await expect(page.getByRole("dialog", { name: "Choose a colour" })).toBeVisible()
  await page.keyboard.press("Escape")
  const paper = page.getByRole("combobox", { name: "Paper" })
  await expect(paper).toBeFocused()
  await expect(paper).toHaveAttribute("aria-required", "true")
  await expect(paper).toHaveAttribute("aria-invalid", "true")
  await expect(paper).toHaveAccessibleDescription("Behind the text. Too close to the text.")
  await page.locator("label", { hasText: "Accent" }).click()
  const accent = page.getByRole("group", { name: "Accent" }).getByRole("slider", { name: "Saturation" })
  await expect(accent).toBeFocused()
  await expect(accent).toHaveAttribute("aria-invalid", "true")
  await expect(accent).toHaveAccessibleDescription("Links and buttons. Too close to the paper.")
  await accent.press("End")
  for (const [name, value] of [["paper", "#4080c0"], ["accent", "#0060c0"]] as const) await expect(page.locator(\`input[name=\${name}]\`)).toHaveValue(value)
})

test("a tooltip around the field leaves the field as it is", async ({ page }) => {
  await open(page, { c: "color-picker", demo: "tip", height: 700 })
  const field = page.getByRole("combobox", { name: "Accent" })
  await field.hover()
  await expect(page.getByText("For links and buttons")).toBeVisible()
  await field.click()
  await expect(page.getByRole("dialog", { name: "Accent" })).toBeVisible()
})
`;export{e as default};
