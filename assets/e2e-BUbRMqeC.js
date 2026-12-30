const e=`import { expect, open, test } from "../../tests/helpers"

const scene = { c: "wheel-picker", demo: "time" }
type Page = import("@playwright/test").Page
const middle = async (page: Page, name: string) => {
  const box = (await page.getByRole("listbox", { name }).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test("a thrown wheel runs on after the hand has let go, and reports once when it has found its row", async ({ page }) => {
  await open(page, scene)
  const at = await middle(page, "Minute")
  // The whole throw happens in the page: a pause on the way from the test to the browser would make it no throw.
  await page.getByRole("listbox", { name: "Minute" }).evaluate(async (wheel, { x, y }) => {
    const send = (type: string, clientY: number) => wheel.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, isPrimary: true, button: type === "pointermove" ? -1 : 0, clientX: x, clientY }))
    send("pointerdown", y + 60)
    for (let i = 1; i <= 5; i++) { await new Promise(requestAnimationFrame); send("pointermove", y + 60 - i * 18) }
    send("pointerup", y - 30)
  }, at)
  await expect(page.getByTestId("saved")).not.toHaveText("")
  const end = (await page.getByTestId("value").textContent())!
  // The hand itself went two and a half rows, from 30 to 32 or 33.
  expect(Number(end.slice(3))).toBeGreaterThan(35)
  await expect(page.getByTestId("saved")).toHaveText(end)
  // It stands exactly in its row: nothing is left of the turn.
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-front]")].filter((e) => e.style.transform === "none").map((e) => e.textContent).join(":"))).toBe(end)
})

test("held still before letting go, it stays where the hand put it", async ({ page }) => {
  await open(page, scene)
  const at = await middle(page, "Hour")
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await page.mouse.move(at.x, at.y + 72, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("05:30")
  await expect(page.getByTestId("saved")).toHaveText("")
  await page.waitForTimeout(120)
  await page.mouse.up()
  await expect(page.getByTestId("saved")).toHaveText("05:30")
})

test("Escape in the middle of a drag turns it back", async ({ page }) => {
  await open(page, scene)
  const at = await middle(page, "Hour")
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await page.mouse.move(at.x, at.y - 110, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("10:30")
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("07:30")
  await expect(page.getByTestId("saved")).toHaveText("")
})

test("works by keyboard alone: arrows, and typing 1 9 4 5 sets a quarter to eight", async ({ page }) => {
  await open(page, scene)
  await page.keyboard.press("Tab")
  const hour = page.getByRole("listbox", { name: "Hour" }), minute = page.getByRole("listbox", { name: "Minute" })
  await expect(hour).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("08:30")
  await page.keyboard.press("ArrowRight")
  await expect(minute).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await expect(page.getByTestId("value")).toHaveText("08:29")
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.type("1945")
  await expect(page.getByTestId("value")).toHaveText("19:45")
  await expect(minute).toBeFocused()
  await page.keyboard.press("End")
  await expect(page.getByTestId("value")).toHaveText("19:59")
  // After 59 comes 00, the short way round.
  await page.keyboard.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("19:00")
})

test("says which option it is, of how many", async ({ page }) => {
  await open(page, scene)
  const hour = page.getByRole("listbox", { name: "Hour" }), chosen = hour.getByRole("option", { selected: true })
  await expect(chosen).toHaveText("07")
  await expect(chosen).toHaveAttribute("aria-posinset", "8")
  await expect(chosen).toHaveAttribute("aria-setsize", "24")
  expect(await hour.getAttribute("aria-activedescendant")).toBe(await chosen.getAttribute("id"))
})

test("a press on a row goes there, and pressing five times goes five rows", async ({ page }) => {
  await open(page, scene)
  const at = await middle(page, "Hour")
  await page.mouse.click(at.x, at.y + 34)
  await expect(page.getByTestId("value")).toHaveText("08:30")
  await expect(page.getByTestId("saved")).toHaveText("08:30")
  await page.getByRole("listbox", { name: "Hour" }).focus()
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("13:30")
})

test("the mouse wheel turns the column under it, one row a notch, and the page stays", async ({ page }) => {
  await open(page, { ...scene, height: 260 })
  const at = await middle(page, "Minute")
  await page.mouse.move(at.x, at.y)
  await page.mouse.wheel(0, 100)
  await expect(page.getByTestId("value")).toHaveText("07:31")
  await page.mouse.wheel(0, -100)
  await expect(page.getByTestId("value")).toHaveText("07:30")
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test("with twelve hours, passing 12 turns AM into PM, and PM keeps the hour", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "half" })
  const hour = page.getByRole("listbox", { name: "Hour" }), period = page.getByRole("listbox", { name: "AM or PM" })
  await hour.press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("12:30")
  await expect(period.getByRole("option", { selected: true })).toHaveText("PM")
  await hour.press("7")
  await expect(page.getByTestId("value")).toHaveText("19:30")
  await period.press("a")
  await expect(page.getByTestId("value")).toHaveText("07:30")
  await expect(hour.getByRole("option", { selected: true })).toHaveText("7")
})

test("a value that is not accepted turns back by itself, and is not saved", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "strict" })
  const hour = page.getByRole("listbox", { name: "Hour" })
  await hour.press("ArrowDown")
  // While the hour is still on its way back, the minutes can be changed.
  await page.getByRole("listbox", { name: "Minute" }).press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("17:31")
  await expect(page.getByTestId("saved")).toHaveText("17:31")
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-front]")].filter((e) => e.style.transform === "none").map((e) => e.textContent).join(":"))).toBe("17:31")
})

test("when an option goes away, the nearest one takes its place and is reported", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "date" })
  const month = page.getByRole("listbox", { name: "Month" }), day = page.getByRole("listbox", { name: "Day" })
  await month.press("ArrowDown")
  await expect(day.getByRole("option", { selected: true })).toHaveText("28")
  await expect(page.getByTestId("value")).toHaveText("2-28")
  await expect(page.getByTestId("saved")).toHaveText("2-28")
  await expect(page.locator("input[name='birthday.day']")).toHaveValue("28")
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-front]")].filter((e) => e.style.transform === "none").map((e) => e.textContent).join("-"))).toBe("2-28")
})

test("a month that only passes by takes nothing away from the day", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "date" })
  const at = await middle(page, "Month")
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await page.mouse.move(at.x, at.y - 36, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("2-28")
  await page.mouse.move(at.x, at.y - 72, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("3-31")
  // Pulled past the first month, Escape still finds the way back to where it was.
  await page.mouse.move(at.x, at.y + 120, { steps: 6 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("1-31")
  await expect(page.getByTestId("saved")).toHaveText("")
  const month = page.getByRole("listbox", { name: "Month" })
  await month.press("5")
  await expect(page.getByTestId("saved")).toHaveText("5-31")
  const now = await middle(page, "Month")
  await page.mouse.move(now.x, now.y)
  await page.mouse.down()
  await page.mouse.move(now.x, now.y + 260, { steps: 6 })
  await page.keyboard.press("Escape")
  await page.mouse.up()
  await expect(page.getByTestId("value")).toHaveText("5-31")
})

test("a time that is not set yet counts from 00:00, and is reported whole", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "unset" })
  await page.getByRole("listbox", { name: "Minute" }).press("ArrowDown")
  await expect(page.getByTestId("value")).toHaveText("00:01")
  await expect(page.getByTestId("saved")).toHaveText("00:01")
})

test("a time reads from left to right, also on a page from right to left", async ({ page }) => {
  await open(page, scene)
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  expect((await middle(page, "Hour")).x).toBeLessThan((await middle(page, "Minute")).x)
  await page.getByRole("listbox", { name: "Hour" }).press("ArrowRight")
  await expect(page.getByRole("listbox", { name: "Minute" })).toBeFocused()
  // Words follow the page, and the arrow goes to the wheel it points at.
  await open(page, { c: "wheel-picker", demo: "date" })
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  expect((await middle(page, "Month")).x).toBeGreaterThan((await middle(page, "Day")).x)
  await page.getByRole("listbox", { name: "Month" }).press("ArrowLeft")
  await expect(page.getByRole("listbox", { name: "Day" })).toBeFocused()
})

test("keeps to the hand on a page that is scaled down", async ({ page }) => {
  await open(page, scene)
  await page.addStyleTag({ content: "main{scale:0.5}" })
  const at = await middle(page, "Hour")
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await page.mouse.move(at.x, at.y + 36, { steps: 4 })
  await expect(page.getByTestId("value")).toHaveText("05:30")
  await page.waitForTimeout(120)
  await page.mouse.up()
  await page.mouse.click(at.x, at.y + 17)
  await expect(page.getByTestId("value")).toHaveText("06:30")
})

test("takes its name, hint and error from a form row, and a press on the name goes to it", async ({ page }) => {
  await open(page, { c: "wheel-picker", demo: "form" })
  await page.getByText("Pick-up time").click()
  const hour = page.getByRole("group", { name: "Pick-up time" }).getByRole("listbox", { name: "Hour" })
  await expect(hour).toBeFocused()
  await expect(hour).toHaveAttribute("aria-invalid", "true")
  await expect(hour).toHaveAttribute("aria-required", "true")
  await expect(hour).toHaveAccessibleDescription("The shop closes at six. Choose a time before 18:00.")
})
`;export{e as default};
