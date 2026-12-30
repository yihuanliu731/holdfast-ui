const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "fine-slider", demo: "one" }

test("follows the hand, and reports once when it lets go", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator("[data-slot=fine-slider]").boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + 60, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 160, y, { steps: 6 })
  await expect(page.getByTestId("value")).toHaveText("50")
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.mouse.move(box.x + box.width + 200, y, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("100")
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("100")
})

test("Escape in the middle of a drag puts the old value back", async ({ page }) => {
  await open(page, scene)
  const box = (await page.locator("[data-slot=fine-slider]").boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + 60, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 200, y, { steps: 3 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("40")
  await expect(page.getByTestId("saved")).toHaveText("")
})

test("works by keyboard alone, with arrows and by typing", async ({ page }) => {
  await open(page, scene)
  const slider = page.getByRole("slider", { name: "Opacity" })
  await slider.focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByTestId("value")).toHaveText("41")
  await page.keyboard.press("End")
  await expect(page.getByTestId("value")).toHaveText("100")
  await expect(page.getByTestId("saved")).toHaveText("41,100")
  const field = page.getByRole("textbox")
  await field.focus()
  await field.fill("62.4%")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("62")
  await expect(slider).toBeFocused()
  await field.focus()
  await field.fill("abc")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("62")
})

test("holds on to the recommended value, and a double click goes back to it", async ({ page }) => {
  await open(page, scene)
  const bar = page.locator("[data-slot=fine-slider]"), box = (await bar.boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + 60, y)
  await page.mouse.down()
  // 3 px beside the middle would be 51 without the hold.
  await page.mouse.move(box.x + box.width / 2 + 3, y, { steps: 5 })
  await expect(page.getByTestId("value")).toHaveText("50")
  await page.mouse.up()
  await page.getByRole("slider").press("Home")
  await expect(page.getByTestId("value")).toHaveText("0")
  await page.mouse.dblclick(box.x + 100, y)
  await expect(page.getByTestId("value")).toHaveText("50")
})

test("Tab past it saves nothing, also after the value was changed from outside", async ({ page }) => {
  await open(page, scene)
  const outside = page.getByRole("button", { name: "Change it from outside" })
  await outside.click()
  await expect(page.getByTestId("value")).toHaveText("70")
  await outside.focus()
  await page.keyboard.press("Tab")
  await expect(page.getByRole("slider")).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.getByRole("textbox")).toBeFocused()
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.getByRole("slider").press("ArrowRight")
  await expect(page.getByTestId("saved")).toHaveText("71")
})

test("a value the page does not take is neither shown nor saved", async ({ page }) => {
  await open(page, { c: "fine-slider", demo: "refused" })
  const box = (await page.locator("[data-slot=fine-slider]").boundingBox())!, y = box.y + box.height / 2
  await page.mouse.move(box.x + 60, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 150, y, { steps: 6 })
  await page.mouse.move(box.x + 300, y)
  const value = (await page.getByTestId("value").textContent())!
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText(value)
  await page.getByRole("slider").press("End")
  await page.getByRole("textbox").fill("90")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox")).toHaveValue(value)
  await expect(page.getByTestId("value")).toHaveText(value)
  await expect(page.getByTestId("saved")).toHaveText(value)
})

test("the right arrow goes to the right on every page, and the sheet ends under the hand on one that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await page.getByRole("slider").press("ArrowRight")
  await expect(page.getByTestId("value")).toHaveText("41")
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const box = (await page.locator("[data-slot=fine-slider]").boundingBox())!
  await page.mouse.move(box.x + 60, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 16, box.y + box.height / 2, { steps: 4 })
  // 9 px of the bar at each end belong to the grip: (16 - 4.5) of (160 - 9).
  await expect(page.getByTestId("value")).toHaveText("8")
  await page.mouse.up()
})

test("takes its name, hint and error from a form row, and a press on the name goes to it", async ({ page }) => {
  await open(page, { c: "fine-slider", demo: "form" })
  await page.getByText("Loudness").click()
  const slider = page.getByRole("slider", { name: "Loudness" })
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute("aria-invalid", "true")
  await expect(slider).toHaveAttribute("aria-required", "true")
  await expect(slider).toHaveAccessibleDescription("For everybody in the room. Above 80 the neighbours can hear it.")
  await expect(page.getByRole("textbox")).toHaveAccessibleName("Type a value")
})
`;export{e as default};
