import { expect, hammer, open, test } from "../../tests/helpers"

const c = "page-form"

test("lists what to fix and jumps to the field", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("button", { name: "Save" }).click()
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
  await page.getByRole("button", { name: "Save" }).click()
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
  expect(new URL(page.url()).hash).toBe("")
  await expect(link).toBeFocused()
  await link.click()
  await dialog.getByRole("button", { name: "Discard changes" }).click()
  await expect.poll(() => new URL(page.url()).hash).toBe("#/runs")
})

test("asks from the phone drawer too", async ({ page }) => {
  await open(page, { c, width: 390, height: 844 })
  await page.getByRole("textbox", { name: "Name" }).fill("Harbour")
  await page.getByRole("button", { name: "Menu", exact: true }).click()
  await page.getByRole("link", { name: "Runs" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Discard changes" }).click()
  await expect.poll(() => new URL(page.url()).hash).toBe("#/runs")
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
  await page.getByRole("button", { name: "Save" }).click()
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
