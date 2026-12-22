import { expect, hammer, open, test } from "../../tests/helpers"

const c = "page-settings"

test("saves each group on its own", async ({ page }) => {
  await open(page, { c })
  const region = page.getByRole("form", { name: "Region" })
  const email = page.getByRole("form", { name: "Email" })
  await email.getByRole("checkbox", { name: "Weekly digest" }).click()
  await region.getByRole("combobox", { name: "Time zone" }).click()
  await page.getByRole("option", { name: "Asia/Shanghai" }).click()
  await region.getByRole("button", { name: "Save" }).click()
  await expect(region.locator("[data-slot=async-button]")).toHaveAttribute("data-status", "success")
  await expect(region).not.toContainText("Unsaved changes")
  await expect(email).toContainText("Unsaved changes")
})

test("has nothing to save until something changes, and undo keeps the keyboard", async ({ page }) => {
  await open(page, { c })
  const email = page.getByRole("form", { name: "Email" })
  const save = email.locator("[data-slot=async-button]")
  await expect(save).toHaveAttribute("aria-disabled", "true")
  const digest = email.getByRole("checkbox", { name: "Weekly digest" })
  await digest.focus()
  await page.keyboard.press("Space")
  await expect(digest).not.toBeChecked()
  await expect(save).not.toHaveAttribute("aria-disabled", "true")
  await email.getByRole("button", { name: "Undo changes" }).focus()
  await page.keyboard.press("Enter")
  await expect(digest).toBeChecked()
  await expect(save).toBeFocused()
})

test("says when saving fails and saves on the second try", async ({ page }) => {
  await open(page, { c, demo: "failingOnce" })
  const email = page.getByRole("form", { name: "Email" })
  await email.getByRole("checkbox", { name: "Mentions" }).click()
  await hammer(page, email.locator("[data-slot=async-button]"))
  await expect(email.getByRole("alert")).toContainText("were not saved")
  await email.getByRole("button", { name: "Not saved, try again" }).click()
  await expect(email.locator("[data-slot=async-button]")).toHaveAttribute("data-status", "success")
  await expect(email.getByRole("alert")).toHaveCount(0)
})

test("asks before leaving with a group unsaved", async ({ page }) => {
  await open(page, { c })
  await page.getByRole("checkbox", { name: "Mentions" }).click()
  await page.getByRole("link", { name: "Runs" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Keep editing" }).click()
  await expect(page.getByRole("alertdialog")).toBeHidden()
  expect(new URL(page.url()).hash).toBe("")
})

test("asks before anything in the danger zone happens", async ({ page }) => {
  await open(page, { c })
  const button = page.locator("[data-slot=danger-action]").getByRole("button", { name: "Clear history" })
  await button.click()
  const dialog = page.getByRole("alertdialog")
  await expect(dialog).toContainText("1,284 logs")
  await page.keyboard.press("Escape")
  await expect(button).toBeFocused()
  await expect(page.getByTestId("done")).toHaveText("")
  await button.click()
  await dialog.getByRole("button", { name: "Clear history" }).click()
  await expect(page.getByTestId("done")).toHaveText("history")
})
