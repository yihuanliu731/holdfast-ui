const e=`import { expect, expectFocusKept, open, test } from "../../tests/helpers"
import type { Page } from "@playwright/test"

const rows = (page: Page) => page.locator("[data-slot=form-row]")
const boxes = async (page: Page) => [...(await rows(page).all()), page.getByTestId("after")].map((row) => row.boundingBox())
const layout = async (page: Page) => (await Promise.all(await boxes(page))).map((b) => [Math.round(b!.y), Math.round(b!.height)])

test("gives every control its name, hint, error and required state", async ({ page }) => {
  await open(page, { c: "form-row", demo: "toggled" })
  const name = page.getByRole("textbox", { name: "Name", exact: true })
  const note = page.getByRole("textbox", { name: "Note", exact: true })
  const role = page.getByRole("combobox", { name: "Role" })
  await expect(name).toHaveAccessibleDescription("As on your badge.")
  await expect(name).toHaveAttribute("aria-required", "true")
  await expect(name).not.toHaveAttribute("aria-invalid")
  await expect(note).not.toHaveAttribute("aria-required")
  await expect(note).toHaveAccessibleDescription("")
  await expect(role).toBeVisible()
  await page.getByRole("button", { name: "Toggle errors" }).click()
  await expect(name).toHaveAccessibleDescription("As on your badge. Fill this in.")
  for (const control of [name, note, role]) await expect(control).toHaveAttribute("aria-invalid", "true")
  await expect(note).toHaveAccessibleDescription("Fill this in.")
  await expect(role).toHaveAccessibleDescription("Fill this in.")
})

test("says “Required” in words, not with a lone asterisk, in both languages", async ({ page }) => {
  for (const [locale, word] of [["en", "Required"], ["zh", "必填"]] as const) {
    await open(page, { c: "form-row", demo: "toggled", locale })
    await expect(rows(page).first().locator("label")).toContainText(word)
  }
})

test("focuses the control when its label is clicked", async ({ page }) => {
  await open(page, { c: "form-row", demo: "toggled" })
  await rows(page).nth(1).locator("label").click()
  await expect(page.getByRole("textbox", { name: "Note" })).toBeFocused()
})

for (const demo of ["toggled", "toggledLeft"]) {
  test(\`does not move anything when a one-line error appears or goes (\${demo})\`, async ({ page }) => {
    await open(page, { c: "form-row", demo })
    const before = await layout(page)
    await page.getByRole("button", { name: "Toggle errors" }).click()
    await expect(page.getByText("Fill this in.").first()).toBeVisible()
    expect(await layout(page)).toEqual(before)
    await page.getByRole("button", { name: "Toggle errors" }).click()
    await expect(page.getByText("Fill this in.")).toHaveCount(0)
    expect(await layout(page)).toEqual(before)
  })
}

test("grows only when the error needs more than one line, and never cuts it off", async ({ page }) => {
  await open(page, { c: "form-row", demo: "long" })
  const row = rows(page).first()
  const before = (await row.boundingBox())!.height
  await page.getByRole("button", { name: "Toggle errors" }).click()
  await expect.poll(async () => (await row.boundingBox())!.height).toBeGreaterThan(before)
  const error = row.locator("[data-slot=form-row-error]")
  expect(await error.evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true)
})

test("lists every error after a failed submit and moves focus to the list", async ({ page }) => {
  await open(page, { c: "form-row", demo: "normal" })
  const summary = page.getByRole("group", { name: "2 things to fix" })
  await expect(summary).toHaveCount(0)
  await page.getByRole("textbox", { name: "Name" }).focus()
  await page.keyboard.press("Enter")
  await expect(summary).toBeFocused()
  await expect(summary.getByRole("link")).toHaveText(["Name Enter a name.", "Note Write at least 3 characters."])
})

test("jumps from a listed error to its field by keyboard", async ({ page, browserName }) => {
  await open(page, { c: "form-row", demo: "normal", height: 320 })
  await page.getByRole("button", { name: "Send invitation" }).click()
  await expect(page.getByRole("group", { name: "2 things to fix" })).toBeFocused()
  // Safari leaves links out of the Tab order unless Option is held.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab"
  await page.keyboard.press(tab)
  await page.keyboard.press(tab)
  await page.keyboard.press("Enter")
  const note = page.getByRole("textbox", { name: "Note" })
  await expect(note).toBeFocused()
  await expect(note).toBeInViewport()
  expect(new URL(page.url()).hash).toBe("")
})

test("leaves focus where the user is typing while the list updates, and takes it again on the next failure", async ({ page }) => {
  await open(page, { c: "form-row", demo: "normal" })
  const send = page.getByRole("button", { name: "Send invitation" })
  await send.click()
  const name = page.getByRole("textbox", { name: "Name" })
  await name.fill("Ada")
  await expect(page.getByRole("group", { name: "1 thing to fix" })).toBeVisible()
  await expect(name).toBeFocused()
  await name.fill("")
  await expect(name).toBeFocused()
  await send.click()
  await expect(page.getByRole("group", { name: "2 things to fix" })).toBeFocused()
})

test("still takes focus when the errors arrive after the attempt", async ({ page }) => {
  await open(page, { c: "form-row", demo: "late" })
  await page.getByRole("button", { name: "Send invitation" }).click()
  await expect(page.getByRole("group", { name: "2 things to fix" })).toBeFocused()
})

test("drops the list once everything is fixed, without losing focus", async ({ page }) => {
  await open(page, { c: "form-row", demo: "normal" })
  await page.getByRole("button", { name: "Send invitation" }).click()
  await page.getByRole("textbox", { name: "Name" }).fill("Ada")
  await page.getByRole("textbox", { name: "Note" }).fill("Welcome")
  await expect(page.getByRole("group")).toHaveCount(0)
  await expectFocusKept(page)
})

test("puts the label beside the control on a wide screen and above it on a narrow one", async ({ page }) => {
  for (const [demo, width, beside] of [["left", 1200, true], ["left", 390, false], ["normal", 1200, false]] as const) {
    await open(page, { c: "form-row", demo, width })
    const label = (await rows(page).first().locator("label").boundingBox())!
    const input = (await page.getByRole("textbox", { name: "Name" }).boundingBox())!
    if (beside) expect(label.x + label.width).toBeLessThanOrEqual(input.x)
    else expect(label.y + label.height).toBeLessThanOrEqual(input.y)
  }
})

test("apart: the control sits at the far end, also on a phone, and an error gets a line of its own", async ({ page }) => {
  for (const width of [900, 390]) {
    await open(page, { c: "form-row", demo: "apart", width })
    const row = rows(page).nth(1)
    const box = (await row.boundingBox())!, control = (await page.getByRole("checkbox", { name: "Weekly digest" }).boundingBox())!
    expect(Math.abs(box.x + box.width - control.x - control.width)).toBeLessThanOrEqual(1)
    const label = (await row.locator("label").boundingBox())!
    expect(label.x + label.width).toBeLessThan(control.x)
    await page.getByRole("button", { name: "Toggle errors" }).click()
    const error = (await row.getByText("Pick at least one.").boundingBox())!
    expect(error.y).toBeGreaterThanOrEqual(control.y + control.height - 1)
    await expect(page.getByRole("checkbox", { name: "Weekly digest" })).toHaveAccessibleDescription(/Every Monday\\..*Pick at least one\\./)
  }
})
`;export{e as default};
