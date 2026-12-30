const e=`import { expect, hammer, open, test } from "../../tests/helpers"

const scene = { c: "pour-menu", demo: "one" }
const sheet = "[data-slot=pour-menu-content]"

test("works by keyboard alone, opens at once, and gives the focus back", async ({ page }) => {
  await open(page, scene)
  const more = page.getByRole("button", { name: "More" })
  await more.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitem", { name: /Rename/ })).toBeFocused()
  expect(await page.locator(sheet).getAttribute("data-pouring")).toBeNull()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("copy")
  await expect(more).toBeFocused()
  const delivery = page.getByRole("combobox", { name: "Delivery" })
  await delivery.focus()
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("listbox")).toBeVisible()
  await page.keyboard.press("e")
  await expect(page.getByRole("option", { name: /Express/ })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("copy,express")
  await expect(delivery).toHaveText("Express")
  await expect(delivery).toBeFocused()
})

test("pours out under a mouse, and comes to rest as an ordinary box", async ({ page }) => {
  await open(page, scene)
  await page.getByRole("button", { name: "More" }).click()
  const water = page.locator("[data-slot=pour-menu-water]")
  await expect(page.locator(sheet)).toHaveAttribute("data-pouring", "")
  await expect(water).toHaveAttribute("d", /^M/)
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  await expect(water).toBeHidden()
  await expect(page.locator(sheet)).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  await page.mouse.click(600, 20)
  await expect(page.locator(sheet)).toHaveCount(0)
})

test("Escape in the middle of the pour closes it and changes nothing", async ({ page }) => {
  await open(page, scene)
  const delivery = page.getByRole("combobox", { name: "Delivery" })
  await delivery.click()
  await expect(page.locator(sheet)).toHaveAttribute("data-pouring", "")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toBeHidden()
  await expect(delivery).toBeFocused()
  await expect(delivery).toHaveText("Choose…")
  await expect(page.getByTestId("log")).toHaveText("")
})

test("closed and opened again in one quick breath it stays one sheet, and one choice is told once", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await open(page, scene)
  const more = page.getByRole("button", { name: "More" })
  const box = (await more.boundingBox())!, press = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await press()
  await expect(page.locator(sheet)).toHaveCount(1)
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  // Away and back again while it is still being sucked in.
  await press()
  await expect(page.locator(\`\${sheet}[data-open]\`)).toHaveCount(0)
  await press()
  await expect(page.locator(sheet)).toHaveCount(1)
  await expect(page.locator(sheet)).toHaveAttribute("data-open", "")
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  await hammer(page, page.getByRole("menuitem", { name: /Share/ }), 4)
  await expect(page.getByTestId("log")).toHaveText("share")
  // Faster than any hand: whatever it ends as, never two.
  await hammer(page, more, 6)
  expect(await page.locator(\`\${sheet}:not([data-closed])\`).count()).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})

test("goes up where there is no room below", async ({ page }) => {
  await open(page, { c: "pour-menu", demo: "low", width: 600, height: 420 })
  const button = page.getByRole("combobox", { name: "Delivery" })
  await button.click()
  await expect(page.locator(sheet)).toHaveAttribute("data-side", "top")
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  const a = (await button.boundingBox())!, b = (await page.locator(sheet).boundingBox())!
  expect(b.y + b.height).toBeLessThan(a.y)
  expect(b.y).toBeGreaterThanOrEqual(0)
})

test("forty options stay within the window and scroll on their own", async ({ page }) => {
  await open(page, { c: "pour-menu", demo: "worst", width: 390, height: 500 })
  await page.getByRole("combobox", { name: "Warehouse" }).click()
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  const box = (await page.locator(sheet).boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(500)
  expect(box.height).toBeLessThanOrEqual(305)
  await page.keyboard.press("End")
  await expect(page.getByRole("option", { name: "Warehouse 40" })).toBeInViewport()
})

test("with reduced motion the sheet is simply there", async ({ page }) => {
  await open(page, { ...scene, reduced: true })
  await page.getByRole("button", { name: "More" }).click()
  await expect(page.locator(sheet)).toBeVisible()
  expect(await page.locator(sheet).getAttribute("data-pouring")).toBeNull()
  await expect(page.locator("[data-slot=pour-menu-water]")).toBeHidden()
})

test("takes its name, hint and error from a form row, goes into the form, and lines up from right to left", async ({ page }) => {
  await open(page, { c: "pour-menu", demo: "form" })
  const field = page.getByRole("combobox", { name: /Delivery/ })
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveAttribute("aria-required", "true")
  await expect(field).toHaveAccessibleDescription("You can change it until the parcel leaves. Choose how it should arrive.")
  await page.locator("label").click({ position: { x: 8, y: 8 } })
  await expect(page.getByRole("listbox")).toBeVisible()
  await expect(page.locator("[data-pouring]")).toHaveCount(0)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toBeHidden()
  await expect(field).toBeFocused()
  await page.evaluate(() => { document.documentElement.dir = "rtl" })
  await field.click()
  await expect(page.locator(sheet)).not.toHaveAttribute("data-pouring")
  const a = (await field.boundingBox())!, b = (await page.locator(sheet).boundingBox())!
  expect(Math.abs(a.x + a.width - (b.x + b.width))).toBeLessThan(1.5)
  await page.getByRole("option", { name: /Express/ }).click()
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.getByTestId("sent")).toHaveText("express")
})
`;export{e as default};
