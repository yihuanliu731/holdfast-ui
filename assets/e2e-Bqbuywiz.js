const e=`import type { Page } from "@playwright/test"
import { expect, expectAxeClean, expectBigTargets, expectFocusKept, open, test } from "../../tests/helpers"

const box = (page: Page) => page.getByRole("combobox", { name: "Reviewer" })
const calls = async (page: Page) => JSON.parse((await page.getByTestId("calls").textContent())!) as string[]
/** The option the arrow keys are on. */
const highlighted = (page: Page) => page.locator("[role=option][data-highlighted]")
const scene = async (page: Page, demo: string) => {
  await open(page, { c: "search-select", demo })
  await page.keyboard.press("Tab")
  await expect(box(page)).toBeFocused()
}

test("can be searched, chosen from and cleared with the keyboard alone", async ({ page }) => {
  await scene(page, "normal")
  await page.keyboard.type("platf")
  await expect(page.getByRole("option")).toHaveCount(2)
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("u2")
  await expect(box(page)).toHaveValue("Alan Brooks")
  await expect(page.getByRole("listbox")).toBeHidden()
  await page.keyboard.press("Escape")
  await expect(page.getByTestId("value")).toHaveText("none")
  await expect(box(page)).toHaveValue("")
  await expect(box(page)).toBeFocused()
})

test("shows the description under each name", async ({ page }) => {
  await scene(page, "normal")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option", { name: /Alice Chen/ })).toContainText("Design")
})

test("says there is nothing, on a row the arrow keys reach and Enter does not choose", async ({ page }) => {
  await scene(page, "normal")
  await page.keyboard.type("qqq")
  await page.keyboard.press("ArrowDown")
  await expect(highlighted(page)).toHaveText("No matches")
  await expect(page.getByRole("status")).toHaveText("No matches")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("none")
  await expect(page.getByRole("listbox")).toBeVisible()
})

test("asks the server once, after the typing pauses", async ({ page }) => {
  await scene(page, "remote")
  await page.keyboard.type("ali", { delay: 60 })
  await expect(page.getByRole("option", { name: /Alice Chen/ })).toBeVisible()
  await page.waitForTimeout(400)
  expect(await calls(page)).toEqual(["ali"])
})

test("shows a searching row that the arrow keys reach and Enter does not choose", async ({ page }) => {
  await scene(page, "slow")
  await page.keyboard.type("a")
  await page.keyboard.press("ArrowDown")
  await expect(highlighted(page)).toHaveText("Searching…")
  await expect(page.getByRole("status")).toHaveText("Searching…")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("none")
  await expect(page.getByRole("listbox")).toBeVisible()
})

test("never lets Enter pick a result of the previous words", async ({ page }) => {
  await scene(page, "slow")
  await page.keyboard.type("bruno")
  await expect(page.getByRole("option", { name: /Bruno Silva/ })).toBeVisible()
  await page.keyboard.type("zz")
  const old = page.getByRole("option", { name: /Bruno Silva/ })
  await expect(old).toHaveAttribute("aria-disabled", "true")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("value")).toHaveText("none")
})

test("only the latest words count, even when an older answer arrives later", async ({ page }) => {
  await scene(page, "race")
  await page.keyboard.type("al")
  await expect.poll(() => calls(page)).toEqual(["al"])
  await page.keyboard.type("i")
  await expect(page.getByRole("option")).toHaveText([/Alice Chen/])
  await page.waitForTimeout(1000)
  await expect(page.getByRole("option")).toHaveText([/Alice Chen/])
  expect(await calls(page)).toEqual(["al", "ali"])
})

test("does not search while an input method is composing", async ({ page }) => {
  await scene(page, "remote")
  await page.keyboard.press("ArrowDown")
  await expect.poll(() => calls(page)).toEqual([""])
  const input = box(page)
  await input.evaluate((element: HTMLInputElement) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    element.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }))
    set.call(element, "ali")
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertCompositionText", isComposing: true }))
  })
  await page.waitForTimeout(700)
  expect(await calls(page)).toEqual([""])
  await input.evaluate((element) => element.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "ali" })))
  await expect.poll(() => calls(page)).toEqual(["", "ali"])
})

test("waits for a real input method to finish before searching", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium can drive an input method")
  await scene(page, "remote")
  const ime = await page.context().newCDPSession(page)
  for (const text of ["a", "al", "ali"]) await ime.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
  await page.waitForTimeout(700)
  expect((await calls(page)).filter(Boolean)).toEqual([])
  await ime.send("Input.insertText", { text: "Ali" })
  await expect.poll(async () => (await calls(page)).filter(Boolean)).toEqual(["Ali"])
})

test("a failed search can be retried from the keyboard", async ({ page }) => {
  await scene(page, "failing")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option")).toHaveText("Search failed. Try again")
  await page.keyboard.press("ArrowDown")
  await expect(highlighted(page)).toHaveText("Search failed. Try again")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option", { name: /Alice Chen/ })).toBeVisible()
  await expect(box(page)).toBeFocused()
  await expect(page.getByTestId("value")).toHaveText("none")
})

test("keeps the chosen name whatever the search returns", async ({ page }) => {
  await scene(page, "saved")
  await expect(box(page)).toHaveValue("Zoë Martin")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option", { name: /Alice Chen/ })).toBeVisible()
  await expect(box(page)).toHaveValue("Zoë Martin")
  await box(page).selectText()
  await page.keyboard.type("bru")
  await expect(page.getByRole("option")).toHaveText([/Bruno Silva/])
  await expect(box(page)).toHaveValue("bru")
  await page.keyboard.press("Escape")
  await expect(box(page)).toHaveValue("Zoë Martin")
  await expect(page.getByTestId("value")).toHaveText("u9")
})

test("keeps a name picked from the server after later searches", async ({ page }) => {
  await scene(page, "remote")
  await page.keyboard.type("dana")
  await expect(page.getByRole("option")).toHaveText([/Dana Okafor/])
  await page.keyboard.press("Enter")
  await expect(box(page)).toHaveValue("Dana Okafor")
  await page.keyboard.press("ArrowDown")
  await expect(page.getByRole("option")).toHaveCount(6)
  await page.keyboard.press("Escape")
  await expect(box(page)).toHaveValue("Dana Okafor")
})

test("can be cleared with the button, and focus stays in the box", async ({ page }) => {
  await open(page, { c: "search-select", demo: "saved" })
  await page.getByRole("button", { name: "Clear selection" }).click()
  await expect(page.getByTestId("value")).toHaveText("none")
  await expect(box(page)).toHaveValue("")
  await expectFocusKept(page)
})

test("the open list passes axe, light and dark", async ({ page }) => {
  for (const dark of [false, true]) {
    await open(page, { c: "search-select", dark })
    await box(page).click()
    await expect(page.getByRole("option").first()).toBeVisible()
    await page.waitForTimeout(250)
    await expectAxeClean(page)
  }
})

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test("opens as a plain popup with targets of 44 px", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "pointer: coarse is only emulated in Chromium")
    await open(page, { c: "search-select" })
    await box(page).tap()
    await expect(page.getByRole("option").first()).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await page.waitForTimeout(250)
    await expectBigTargets(page)
  })
})
`;export{e as default};
