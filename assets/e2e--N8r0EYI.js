const e=`import { expect, open, spoken, test } from "../../tests/helpers"

const scene = { c: "number-scrub", demo: "one" }
type Page = import("@playwright/test").Page
/** Takes hold of the name. Returns where the hand is. */
async function grab(page: Page) {
  const box = (await page.locator("[data-scrub]").boundingBox())!, at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  return at
}

test("dragging the name sideways changes the number, and reports once when the hand lets go", async ({ page }) => {
  await open(page, scene)
  const at = await grab(page)
  await page.mouse.move(at.x + 60, at.y, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("50")
  await expect(page.getByTestId("saved")).toHaveText("")
  // Far past the lower end, and straight back up: there is nothing to unwind first.
  await page.mouse.move(at.x - 700, at.y, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("0")
  await page.mouse.move(at.x - 580, at.y, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("10")
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("10")
})

test("holding Shift during a drag makes every step ten", async ({ page }) => {
  await open(page, scene)
  const at = await grab(page)
  await page.mouse.move(at.x + 30, at.y, { steps: 3 })
  await expect(page.getByTestId("value")).toHaveText("45")
  await page.keyboard.down("Shift")
  await page.mouse.move(at.x + 60, at.y, { steps: 3 })
  await expect(page.getByTestId("value")).toHaveText("95")
  await page.keyboard.up("Shift")
  await page.mouse.up()
})

test("Escape in the middle of a drag puts the old number back", async ({ page }) => {
  await open(page, scene)
  const at = await grab(page)
  await page.mouse.move(at.x + 120, at.y, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("60")
  await page.keyboard.press("Escape")
  await page.mouse.move(at.x + 200, at.y)
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("40")
  await expect(page.getByTestId("saved")).toHaveText("")
})

test("works out sums, and goes on from the number that is there after a sign", async ({ page }) => {
  await open(page, scene)
  const field = page.getByRole("spinbutton", { name: "Width" })
  await field.focus()
  for (const [typed, result] of [["12*3", "36"], ["+10%", "40"], ["(8+4)/2", "6"], ["1,200 px", "1200"], ["１２×３", "36"], ["-6", "30"], ["9999", "5000"], ["=2+2", "4"], ["2+", "4"]] as const) {
    await field.fill(typed)
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("value")).toHaveText(result)
    await expect(field).toBeFocused()
  }
  // What cannot be read stays there to be put right, and Escape forgets it.
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveValue("2+")
  await page.keyboard.press("Escape")
  await expect(field).toHaveValue("4")
  await expect(field).not.toHaveAttribute("aria-invalid")
})

test("works by keyboard alone, and can be emptied again", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  const field = page.getByRole("spinbutton", { name: "Width" })
  await expect(field).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("Shift+ArrowUp")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("50")
  await expect(page.getByTestId("saved")).toHaveText("41,51,50")
  await expect(field).toHaveAttribute("aria-valuetext", "50 px")
  await page.keyboard.press("ControlOrMeta+a")
  await page.keyboard.press("Delete")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("null")
  await page.keyboard.press("Tab")
  await expect(page.getByTestId("saved")).toHaveText("41,51,50,null")
})

test("every press of plus counts once, and holding it down keeps counting", async ({ page }) => {
  await open(page, scene)
  const more = page.getByRole("button", { name: "Increase Width" }), box = (await more.boundingBox())!
  for (let i = 0; i < 7; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.getByTestId("value")).toHaveText("47")
  await expect(page.getByTestId("saved")).toHaveText("41,42,43,44,45,46,47")
  await page.mouse.down()
  await expect.poll(async () => Number(await page.getByTestId("value").textContent())).toBeGreaterThan(52)
  await page.mouse.up()
  const end = await page.getByTestId("value").textContent()
  await expect(page.getByTestId("saved")).toHaveText(\`41,42,43,44,45,46,47,\${end}\`)
})

test("a press on the name without a drag goes to the field", async ({ page }) => {
  await open(page, scene)
  await page.locator("[data-scrub]").click()
  await expect(page.getByRole("spinbutton")).toBeFocused()
  await expect(page.getByTestId("value")).toHaveText("40")
})

test("takes its name, hint and error from a form row", async ({ page }) => {
  await open(page, { c: "number-scrub", demo: "form" })
  const field = page.getByRole("spinbutton", { name: "Refund amount" })
  await field.press("Enter")
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveAccessibleDescription("Up to $480.00 Fill in how much goes back.")
  await field.fill("12.5")
  await field.press("Enter")
  await expect(field).toHaveValue("$12.50")
  await expect(field).not.toHaveAttribute("aria-invalid")
  expect(await spoken(page.locator("form"))).toContain("Refund amount")
})

test("two fingers on plus at the same time: it stops when the hand lets go", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "Increase Width" }).evaluate(async (button) => {
    const send = (type: string, pointerId: number) => button.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId, isPrimary: pointerId === 1, pointerType: "touch" }))
    send("pointerdown", 1)
    send("pointerdown", 2)
    await new Promise((done) => setTimeout(done, 700))
    send("pointerup", 2)
    send("pointerup", 1)
  })
  const end = Number(await page.getByTestId("value").textContent())
  expect(end).toBeGreaterThan(40)
  await page.waitForTimeout(600)
  await expect(page.getByTestId("value")).toHaveText(String(end))
  await expect(page.getByTestId("saved")).toHaveText(String(end))
})

test("reads a number the way its language writes it, and says so when it is not sure", async ({ page }) => {
  await open(page, { c: "number-scrub", demo: "german" })
  const field = page.getByRole("spinbutton", { name: "Preis" }), said = page.locator("[data-slot=live-region]")
  for (const [typed, result] of [["1,5", "1.5"], ["1.234,5", "1234.5"], ["1.280,00 €", "1280"], ["2 * 1,25", "2.5"], ["12 500", "12500"]] as const) {
    await field.fill(typed)
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("value")).toHaveText(result)
  }
  // Neither one and a half nor fifteen: it stays there to be put right, also when the focus moves on.
  for (const typed of ["1.5", "12.34", "1.234.5", "1 5", "0.500"]) for (const key of ["Enter", "Tab"]) {
    await field.fill(typed)
    await page.keyboard.press(key)
    await expect(field).toHaveAttribute("aria-invalid", "true")
    await expect(field).toHaveValue(typed)
    await expect(said).toHaveText("Not a number yet. Check what you typed.")
    await expect(page.getByTestId("value")).toHaveText("12500")
    await field.press("Escape")
  }
  // The buttons do not pass over it either.
  await field.fill("1.5")
  await page.getByRole("button", { name: "Increase Preis" }).click()
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(page.getByTestId("value")).toHaveText("12500")
})

test("a number the page does not take is neither shown nor saved", async ({ page }) => {
  await open(page, { c: "number-scrub", demo: "refused" })
  const more = page.getByRole("button", { name: "Increase Seats" }), field = page.getByRole("spinbutton")
  for (let i = 0; i < 4; i++) await more.click()
  await expect(page.getByTestId("saved")).toHaveText("4")
  await field.press("ArrowUp")
  await field.fill("9")
  await page.keyboard.press("Enter")
  await expect(field).toHaveValue("4")
  const at = await grab(page)
  await page.mouse.move(at.x + 60, at.y, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("4")
  await expect(page.getByTestId("saved")).toHaveText("4")
  await field.press("ArrowDown")
  await expect(page.getByTestId("saved")).toHaveText("4,3")
})

test("a sum that is still in the field counts once when the name is dragged", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("spinbutton").fill("+5")
  const at = await grab(page)
  await page.mouse.move(at.x + 60, at.y, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("55")
})

test("reads the same on a page from right to left, and keeps to the hand on one that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  const left = async (wheel: string) => (await page.locator(\`[data-wheel=\${wheel}]\`).boundingBox())!.x
  expect(await left("d1")).toBeLessThan(await left("d0"))
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const at = await grab(page)
  await page.mouse.move(at.x + 30, at.y, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("50")
  await page.mouse.up()
})
`;export{e as default};
