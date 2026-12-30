const e=`import type { Page } from "@playwright/test"
import { expect, expectAxeClean, expectBigTargets, expectNoOverflow, open, test } from "../../tests/helpers"
import type { FilterDefinition } from "./component"

/* Checked by \`tsc\`: the filters have to fit the value. */
type Shape = { status: "open" | "closed"; tags: string[] }
export const typed: FilterDefinition<Shape>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }] },
  // @ts-expect-error there is no such key
  { type: "select", id: "owner", label: "Owner", options: [] },
  // @ts-expect-error a single value cannot take several
  { type: "select", id: "status", label: "Status", multiple: true, options: [] },
]

const value = async (page: Page) => JSON.parse((await page.getByTestId("value").textContent())!) as Record<string, unknown>
const searches = async (page: Page) => JSON.parse((await page.getByTestId("searches").textContent())!) as string[]
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const search = (page: Page) => page.getByRole("searchbox")

test.describe("on a wide screen", () => {
  test("can be used with the keyboard alone, and applies at once", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await button(page, "Status").focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menuitemradio", { name: "Any" })).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    // Moving over an option does not choose it.
    expect(await value(page)).toEqual({})
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menu")).toBeHidden()
    await expect(button(page, "Status")).toBeFocused()
    expect(await value(page)).toEqual({ status: "waiting" })

    await page.keyboard.press("Tab")
    await expect(button(page, "Tags")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menuitemcheckbox", { name: "Bug" })).toBeFocused()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menu")).toBeVisible()
    expect(await value(page)).toEqual({ status: "waiting", tags: ["bug", "billing"] })
    await page.keyboard.press("Escape")
    await expect(button(page, "Tags")).toBeFocused()
  })

  test("removes one condition at a time, moving focus to the next one", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    await button(page, "Remove Status: Open").focus()
    await page.keyboard.press("Enter")
    await expect(button(page, "Remove Tags: Bug")).toBeFocused()
    expect(await value(page)).toEqual({ tags: ["bug", "billing"] })
    await page.keyboard.press("Tab")
    await page.keyboard.press("Enter")
    // It was the last one, so focus steps back.
    await expect(button(page, "Remove Tags: Bug")).toBeFocused()
    expect(await value(page)).toEqual({ tags: ["bug"] })
    await page.keyboard.press("Enter")
    await expect(search(page)).toBeFocused()
    expect(await value(page)).toEqual({})
  })

  test("clears everything and keeps the keyboard in the bar", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    await button(page, "Clear all").focus()
    await page.keyboard.press("Enter")
    expect(await value(page)).toEqual({})
    await expect(search(page)).toBeFocused()
  })

  test("takes a custom control, such as a date range", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await button(page, "Created").click()
    await page.getByLabel("From").fill("2026-03-01")
    expect(await value(page)).toEqual({ created: { from: "2026-03-01" } })
    await page.keyboard.press("Escape")
    await button(page, "Remove Created: after 2026-03-01").click()
    expect(await value(page)).toEqual({})
  })

  test("says how many rows are left", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    await expect(page.locator("[data-slot=live-region]")).toHaveText("12 results")
  })

  test("lets the app's own reset decide what clearing means", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "reset" })
    await expect(search(page)).toHaveValue("old words")
    await button(page, "Clear all").click()
    await expect(search(page)).toHaveValue("")
    await expect(button(page, "Remove Status: Open")).toBeVisible()
  })
})

test.describe("search box", () => {
  test("reports once, after the typing pauses", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await search(page).focus()
    await page.keyboard.type("ticket", { delay: 40 })
    await expect.poll(() => searches(page)).toEqual(["ticket"])
    await page.keyboard.type(" 4")
    await page.keyboard.press("Enter")
    expect(await searches(page)).toEqual(["ticket", "ticket 4"])
    await button(page, "Clear search").click()
    await expect(search(page)).toBeFocused()
    expect(await searches(page)).toEqual(["ticket", "ticket 4", ""])
  })

  test("does not report while an input method is composing", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await search(page).evaluate((element: HTMLInputElement) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
      element.focus()
      element.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }))
      set.call(element, "piao")
      element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertCompositionText", isComposing: true }))
      element.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Enter", isComposing: true, keyCode: 229 }))
    })
    await page.waitForTimeout(600)
    expect(await searches(page)).toEqual([])
    await search(page).evaluate((element) => element.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true })))
    await expect.poll(() => searches(page)).toEqual(["piao"])
  })

  test("waits for a real input method to finish", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium can drive an input method")
    await open(page, { c: "filter-bar" })
    await search(page).focus()
    const ime = await page.context().newCDPSession(page)
    for (const text of ["p", "pi", "piao"]) await ime.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
    await page.waitForTimeout(600)
    expect(await searches(page)).toEqual([])
    await ime.send("Input.insertText", { text: "票" })
    await expect.poll(() => searches(page)).toEqual(["票"])
  })
})

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dialog = (page: Page) => page.getByRole("dialog", { name: "Filters" })

  test("folds into one button that counts the conditions", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    await expect(button(page, "Filters (2)")).toBeVisible()
    await expect(button(page, "Status")).toBeHidden()
  })

  test("cancelling leaves the conditions in force untouched", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    for (const cancel of [() => page.keyboard.press("Escape"), () => button(page, "Close").click(), () => page.mouse.click(10, 10)]) {
      await button(page, "Filters (2)").click()
      await dialog(page).getByRole("radio", { name: "Closed" }).click()
      await dialog(page).getByRole("checkbox", { name: "Idea" }).click()
      await cancel()
      await expect(dialog(page)).toBeHidden()
      expect(await value(page)).toEqual({ status: "open", tags: ["bug", "billing"] })
      await expect(button(page, "Filters (2)")).toBeFocused()
    }
  })

  test("applies the draft, and counts it, only when asked", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await button(page, "Filters").click()
    await expect(button(page, "Show 48 results")).toBeVisible()
    await dialog(page).getByRole("radio", { name: "Closed" }).click()
    await expect(button(page, "Show 16 results")).toBeVisible()
    expect(await value(page)).toEqual({})
    await button(page, "Show 16 results").click()
    await expect(dialog(page)).toBeHidden()
    expect(await value(page)).toEqual({ status: "closed" })
    await expect(button(page, "Filters (1)")).toBeFocused()
  })

  test("can be filled in and applied with the keyboard alone", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await button(page, "Filters").focus()
    await page.keyboard.press("Enter")
    await expect(dialog(page).getByRole("radio", { name: "Any" })).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Tab")
    await expect(dialog(page).getByRole("checkbox", { name: "Bug" })).toBeFocused()
    await page.keyboard.press("Space")
    await button(page, "Show 8 results").focus()
    await page.keyboard.press("Enter")
    expect(await value(page)).toEqual({ status: "open", tags: ["bug"] })
    await expect(button(page, "Filters (2)")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(button(page, "Remove Status: Open")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(button(page, "Remove Tags: Bug")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(search(page)).toBeFocused()
  })

  test("keeps the open draft when the screen is turned", async ({ page }) => {
    await open(page, { c: "filter-bar" })
    await button(page, "Filters").click()
    await dialog(page).getByLabel("From").fill("2026-05-01")
    await dialog(page).getByRole("radio", { name: "Waiting" }).click()
    for (const width of [1200, 390]) {
      await page.setViewportSize({ width, height: 700 })
      await expect(dialog(page).getByRole("radio", { name: "Waiting" })).toBeChecked()
      await expect(dialog(page).getByLabel("From")).toHaveValue("2026-05-01")
    }
    await page.setViewportSize({ width: 1200, height: 700 })
    await dialog(page).getByRole("button", { name: /^Show/ }).click()
    expect(await value(page)).toEqual({ status: "waiting", created: { from: "2026-05-01" } })
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).not.toBe("BODY")
  })

  test("clearing inside the dialog also waits to be applied", async ({ page }) => {
    await open(page, { c: "filter-bar", demo: "applied" })
    await button(page, "Filters (2)").click()
    await dialog(page).getByRole("button", { name: "Clear all" }).click()
    expect(await value(page)).toEqual({ status: "open", tags: ["bug", "billing"] })
    await dialog(page).getByRole("button", { name: /^Show/ }).click()
    expect(await value(page)).toEqual({})
  })

  test("the open dialog fits and passes axe, light and dark", async ({ page }) => {
    for (const dark of [false, true]) {
      await open(page, { c: "filter-bar", demo: "applied", dark })
      await button(page, "Filters (2)").click()
      await expect(dialog(page)).toBeVisible()
      await page.waitForTimeout(300)
      await expectNoOverflow(page)
      await expectAxeClean(page)
    }
  })
})

test.describe("on a touch screen, with the dialog or a menu open", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test("targets are 44 px", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "pointer: coarse is only emulated in Chromium")
    await open(page, { c: "filter-bar", demo: "applied" })
    await button(page, "Filters (2)").tap()
    await page.waitForTimeout(300)
    await expectBigTargets(page)
  })
})

test("the open menu and popover pass axe", async ({ page }) => {
  for (const dark of [false, true]) {
    for (const name of ["Status", "Tags", "Created"]) {
      await open(page, { c: "filter-bar", demo: "applied", dark })
      await button(page, name).click()
      await page.waitForTimeout(250)
      await expectAxeClean(page)
    }
  }
})
`;export{e as default};
