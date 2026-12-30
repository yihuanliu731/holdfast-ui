const e=`import { expect, hammer, open, test } from "../../tests/helpers"

const c = "page-form"

test("lists what to fix and jumps to the field", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("button", { name: "Create project" }).click()
  const summary = page.locator("[data-slot=form-summary]")
  await expect(summary).toBeFocused()
  await summary.getByRole("link").click()
  await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused()
  await page.keyboard.type("Harbour")
  await expect(summary).toHaveCount(0)
})

test("saves once however often Save is pressed", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  const save = page.locator("[data-slot=async-button]")
  await hammer(page, save)
  await page.getByRole("textbox", { name: "Name" }).press("Enter")
  await expect(save).toHaveAttribute("data-status", "success")
  await expect(page.getByTestId("saves")).toHaveText("1")
})

test("a double click on a quick save saves once", async ({ page }) => {
  await open(page, { c, demo: "quick" })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  await page.locator("[data-slot=async-button]").evaluate(async (node: HTMLButtonElement) => { node.click(); await new Promise((done) => setTimeout(done, 150)); node.click() })
  await expect(page.locator("[data-slot=async-button]")).toHaveAttribute("data-status", "success")
  await expect(page.getByTestId("saves")).toHaveText("1")
})

test("keeps what was typed when saving fails, and saves on the second try", async ({ page }) => {
  await open(page, { c, demo: "failingOnce" })
  const name = page.getByRole("textbox", { name: "Name" })
  await name.fill("Harbour")
  await name.press("Enter")
  await expect(page.getByRole("alert")).toContainText("Nothing was saved")
  await expect(name).toHaveValue("Harbour")
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByTestId("saves")).toHaveText("1")
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("shows what the server rejected next to the field", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  await page.getByRole("textbox", { name: "Address" }).fill("taken")
  await page.getByRole("button", { name: "Create project" }).click()
  await expect(page.locator("[data-slot=form-summary]")).toBeFocused()
  await expect(page.getByRole("textbox", { name: "Address" })).toHaveAttribute("aria-invalid", "true")
})

test("asks before a link takes unsaved changes away", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  const link = page.getByRole("link", { name: "Runs" })
  await link.click()
  const dialog = page.getByRole("alertdialog")
  await dialog.getByRole("button", { name: "Keep editing" }).click()
  await expect(dialog).toBeHidden()
  expect(new URL(page.url()).searchParams.get("c")).toBe("page-form")
  await expect(link).toBeFocused()
  await link.click()
  await dialog.getByRole("button", { name: "Discard changes" }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get("c")).toBe("page-console")
})

test("asks from the phone drawer too", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  await page.getByRole("button", { name: "Menu", exact: true }).click()
  await page.getByRole("link", { name: "Runs" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Discard changes" }).click()
  await expect.poll(() => new URL(page.url()).searchParams.get("c")).toBe("page-console")
})

const stopsUnload = () => {
  const event = new Event("beforeunload", { cancelable: true })
  window.dispatchEvent(event)
  return event.defaultPrevented
}

test("warns about closing the tab only while something is unsaved", async ({ page }) => {
  await open(page, { c })
  expect(await page.evaluate(stopsUnload)).toBe(false)
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  expect(await page.evaluate(stopsUnload)).toBe(true)
  await page.getByRole("button", { name: "Create project" }).click()
  await expect(page.getByTestId("saves")).toHaveText("1")
  expect(await page.evaluate(stopsUnload)).toBe(false)
})

test("asks on Cancel only when there is something to lose", async ({ page }) => {
  await open(page, { c })
  const cancel = page.getByRole("button", { name: "Cancel" })
  await cancel.click()
  await expect(page.getByTestId("cancelled")).toHaveText("true")
  await expect(page.getByRole("alertdialog")).toHaveCount(0)
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  await cancel.click()
  await page.keyboard.press("Escape")
  await expect(cancel).toBeFocused()
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Harbour")
})

test("a long form lists its parts, and says in which one something has to be fixed", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const parts = page.getByRole("navigation", { name: "Parts of this form" })
  await expect(parts.locator("[aria-current=true]")).toHaveText("Basics")
  await page.getByRole("button", { name: "Create project" }).click()
  await expect(parts.getByRole("link", { name: /Basics/ })).toContainText("1 to fix")
  await parts.getByRole("link", { name: "Access" }).focus()
  await page.keyboard.press("Enter")
  await expect(parts.locator("[aria-current=true]")).toHaveText("Access")
  await expect(page.getByRole("region", { name: "Access" })).toBeInViewport()
  expect(new URL(page.url()).hash).toBe("")
})

test("the preview follows every letter, and the amount every choice", async ({ page }) => {
  await open(page, { c, width: 1440, height: 900 })
  const aside = page.locator("[data-slot=page-form] aside")
  await page.getByRole("textbox", { name: "Name" }).fill("Tide bar")
  await page.getByRole("textbox", { name: "Address" }).fill("tide-bar")
  await expect(aside).toContainText("Tide bar")
  await expect(aside).toContainText("kelp.example/tide-bar")
  await expect(aside.locator("p .sr-only")).toHaveText("$439")
  await page.getByRole("radio", { name: "Team" }).focus()
  await page.keyboard.press("Space")
  await expect(aside.locator("p .sr-only")).toHaveText("$839")
})

test("keeps its buttons in sight however long the form is", async ({ page }) => {
  await open(page, { c, width: 1280, height: 600 })
  await expect(page.getByRole("button", { name: "Create project" })).toBeInViewport({ ratio: 1 })
})

test("in a frame, its list scrolls the frame and not the page around it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route("**/framed.html", (route) => route.fulfill({ contentType: "text/html", body: \`<!doctype html><body style="margin:0;height:4000px"><div style="height:300px"></div><iframe src="/?c=\${c}" style="width:1420px;height:500px"></iframe>\` }))
  await page.goto("/framed.html")
  const inside = page.frameLocator("iframe"), frame = () => page.frames()[1]!
  await inside.getByRole("textbox").last().waitFor({ state: "attached" })
  await page.evaluate(() => window.scrollTo(0, 120))
  await inside.getByRole("navigation", { name: "Parts of this form" }).getByRole("link", { name: "Size" }).evaluate((link: HTMLElement) => link.click())
  await expect.poll(() => frame().evaluate(() => window.scrollY)).toBeGreaterThan(200)
  await expect(inside.locator("[aria-current=true]")).toHaveText("Size")
  await page.waitForTimeout(700)
  expect(await page.evaluate(() => window.scrollY)).toBe(120)
})
`;export{e as default};
