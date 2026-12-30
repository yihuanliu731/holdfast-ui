const e=`import type { Page } from "@playwright/test"

import { expect, expectFocusKept, expectNoOverflow, hammer, movingTime, open, pressBeforeRedraw, test } from "../../tests/helpers"

const dialog = (page: Page) => page.getByRole("alertdialog")
const cancel = (page: Page) => dialog(page).getByRole("button", { name: "Cancel" })
const action = (page: Page) => dialog(page).locator("[data-slot=confirm-action]")
const answers = (page: Page) => page.getByTestId("answers")
const settled = (page: Page) => dialog(page).evaluate((node) => Promise.all(node.getAnimations().map((a) => a.finished)))

test("asks two questions made at once one after the other, in order", async ({ page }) => {
  await open(page, { c: "confirm", demo: "queued" })
  const ask = page.getByRole("button", { name: "Ask twice" })
  await ask.click()
  await expect(dialog(page)).toHaveCount(1)
  await expect(dialog(page)).toHaveAccessibleName("First question?")
  await dialog(page).getByRole("button", { name: "Confirm" }).click()
  await expect(dialog(page)).toHaveAccessibleName("Second question?")
  await settled(page)
  await cancel(page).click()
  await expect(dialog(page)).toHaveCount(0)
  await expect(answers(page)).toHaveText("true false")
  await expect(ask).toBeFocused()
})

for (const [button, yes, runs] of [["Delete and leave", "Delete", "1"], ["Leave", "Discard", "0"]] as const) test(\`"\${button}": a question that was answered does not come back on the next page\`, async ({ page }) => {
  await open(page, { c: "confirm", demo: "leaving" })
  await page.getByRole("button", { name: button, exact: true }).click()
  await dialog(page).getByRole("button", { name: yes, exact: true }).click()
  await expect(page.getByText("Home")).toBeVisible()
  await page.waitForTimeout(500)
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByTestId("runs")).toHaveText(runs)
})

test("a question nobody has answered moves to the next page's host", async ({ page }) => {
  await open(page, { c: "confirm", demo: "leaving" })
  await page.getByRole("button", { name: "Ask, then leave" }).click()
  await expect(page.getByText("Home")).toBeAttached()
  await expect(dialog(page)).toHaveAccessibleName("Still open?")
  await dialog(page).getByRole("button", { name: "Confirm" }).click()
  await expect(answers(page)).toHaveText("true")
})

test("stays open with the reason after a failure, and answers true when the retry works", async ({ page }) => {
  await open(page, { c: "confirm", demo: "failingOnce" })
  await page.getByRole("button", { name: "Delete project" }).click()
  await action(page).click()
  await expect(dialog(page).getByRole("alert").filter({ hasText: "server" })).toHaveText("That did not work. The server did not answer.")
  await expect(action(page)).toHaveAccessibleName("Try again")
  await expect(answers(page)).toHaveText("")
  await action(page).click()
  await expect(dialog(page)).toHaveCount(0)
  await expect(answers(page)).toHaveText("true")
})

test("cannot be closed while the action runs, and runs it once however often it is pressed", async ({ page }) => {
  await open(page, { c: "confirm", demo: "counted" })
  await page.getByRole("button", { name: "Publish" }).click()
  await settled(page)
  const width = (await action(page).boundingBox())!.width
  await hammer(page, action(page))
  await expect(action(page)).toHaveAttribute("data-status", "pending")
  await page.keyboard.press("Escape")
  await expect(action(page)).toBeFocused()
  await cancel(page).click({ force: true })
  await expect(dialog(page)).toBeVisible()
  expect((await action(page).boundingBox())!.width).toBe(width)
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByTestId("runs")).toHaveText("1")
  await expect(answers(page)).toHaveText("true")
})

test("starts on Cancel when the action is dangerous, and on the action otherwise", async ({ page }) => {
  await open(page, { c: "confirm" })
  const trigger = page.getByRole("button", { name: "Delete project" })
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(cancel(page)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(dialog(page)).toHaveCount(0)
  await expect(answers(page)).toHaveText("false")
  await expect(trigger).toBeFocused()

  await open(page, { c: "confirm", demo: "plain" })
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(action(page)).toBeFocused()
})

test("can be answered with the keyboard alone and gives focus back to what opened it", async ({ page }) => {
  await open(page, { c: "confirm" })
  const trigger = page.getByRole("button", { name: "Delete project" })
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(cancel(page)).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(action(page)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(dialog(page)).toHaveCount(0)
  await expect(answers(page)).toHaveText("true")
  await expect(trigger).toBeFocused()

  await page.keyboard.press("Enter")
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("describes itself with the text and the list of what will be lost", async ({ page }) => {
  await open(page, { c: "confirm" })
  await page.getByRole("button", { name: "Delete project" }).click()
  await expect(dialog(page)).toHaveAccessibleName("Delete this project?")
  await expect(dialog(page)).toHaveAccessibleDescription(/cannot be undone.*12 pages.*share link/)
  await expect(dialog(page).getByRole("list").getByRole("listitem")).toHaveCount(3)
})

test("moves focus to the main area, not the body, when a menu item that opened it is gone", async ({ page }) => {
  await open(page, { c: "confirm", demo: "removedOpener" })
  await page.getByRole("button", { name: "Remove me" }).focus()
  await page.keyboard.press("Enter")
  await action(page).click()
  await expect(dialog(page)).toHaveCount(0)
  await expectFocusKept(page)
  expect(await page.evaluate(() => !!document.activeElement!.closest("main"))).toBe(true)
})

test("moves focus to returnFocus when the opener has been removed", async ({ page }) => {
  await open(page, { c: "confirm", demo: "removedOpener" })
  await page.getByRole("button", { name: "Choose the spare" }).click()
  await page.getByRole("button", { name: "Remove me" }).click()
  await action(page).click()
  await expect(page.getByRole("button", { name: "Spare chosen" })).toBeFocused()
})

test("keeps focus on the page when opened from a menu, with or without returnFocus", async ({ page }) => {
  await open(page, { c: "confirm", demo: "fromMenu" })
  const choose = async (row: string) => {
    await page.getByRole("button", { name: \`\${row} actions\` }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("menuitem")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(cancel(page)).toBeFocused()
    await page.keyboard.press("Tab")
    await page.keyboard.press("Enter")
    await expect(dialog(page)).toHaveCount(0)
    await expect(page.getByRole("button", { name: \`\${row} actions\` })).toHaveCount(0)
  }
  await choose("Draft")
  await expectFocusKept(page)
  await page.getByRole("button", { name: "Use this as the fallback" }).click()
  await choose("Report")
  await expect(page.getByRole("button", { name: "Falling back here" })).toBeFocused()
})

test("throws at once, saying what is missing, when there is no ConfirmHost", async ({ page }) => {
  await open(page, { c: "confirm", demo: "noHost" })
  await page.getByRole("button").click()
  await expect(page.getByTestId("message")).toContainText("needs a <ConfirmHost />")
})

test("lets the declarative dialog hold back the button, run, fail and retry", async ({ page }) => {
  await open(page, { c: "confirm", demo: "declarative" })
  const trigger = page.getByRole("button", { name: "Delete workspace" })
  await trigger.click()
  await settled(page)
  await expect(action(page)).toHaveAttribute("aria-disabled", "true")
  await action(page).click({ force: true })
  await expect(page.getByTestId("runs")).toHaveText("0")
  await dialog(page).getByLabel("Type reef to confirm").fill("reef")
  await action(page).click()
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page)).toContainText("That did not work. You are offline.")
  await action(page).click()
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByTestId("runs")).toHaveText("2")
  await expect(trigger).toBeFocused()
})

test("can guard an adaptive dialog against losing changes", async ({ page }) => {
  await open(page, { c: "confirm", demo: "unsavedChanges" })
  const trigger = page.getByRole("button", { name: "Edit note" })
  await trigger.click()
  const note = page.getByRole("textbox", { name: "Note" })
  await note.fill("half a thought")
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toBeVisible()
  await settled(page)
  await page.keyboard.press("Escape")
  await expect(dialog(page)).toHaveCount(0)
  await expect(note).toHaveValue("half a thought")
  await expect(note).toBeFocused()
  await page.keyboard.press("Escape")
  await dialog(page).getByRole("button", { name: "Discard" }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(dialog(page)).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("speaks Chinese when the page does", async ({ page }) => {
  await open(page, { c: "confirm", locale: "zh" })
  await page.getByRole("button", { name: "删除项目" }).click()
  await expect(dialog(page).getByRole("button", { name: "取消" })).toBeVisible()
})

test("fits 320 px with a very long list, and keeps both buttons on screen", async ({ page }) => {
  await open(page, { c: "confirm", demo: "worst", width: 320, height: 568 })
  await settled(page)
  await expectNoOverflow(page)
  const wider = await dialog(page).evaluate((node) => [node, ...node.querySelectorAll<HTMLElement>("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.matches(".sr-only")).map((e) => e.outerHTML.slice(0, 100)))
  expect(wider).toEqual([])
  for (const button of await dialog(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 })
  await expect(dialog(page).locator("[data-slot=confirm-body]")).toHaveAttribute("tabindex", "0")
})

test("keeps long button texts inside the dialog on a wide screen", async ({ page }) => {
  await open(page, { c: "confirm", demo: "worst" })
  await settled(page)
  const frame = (await dialog(page).boundingBox())!
  for (const button of await dialog(page).getByRole("button").all()) {
    const box = (await button.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(frame.x)
    expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width)
  }
})

test("arrives in 320 ms, leaves in 160 ms, and does not move when motion is reduced", async ({ page }) => {
  await open(page, { c: "confirm" })
  const times = () => page.evaluate(() => [...document.querySelectorAll("[data-slot=alert-dialog-overlay], [data-slot=alert-dialog-content]")].map((e) => getComputedStyle(e).animationDuration))
  await page.getByRole("button", { name: "Delete project" }).click()
  expect(await times()).toEqual(["0.32s", "0.32s"])
  await settled(page)
  await page.keyboard.press("Escape")
  expect(await times()).toEqual(["0.16s", "0.16s"])

  await open(page, { c: "confirm", reduced: true })
  await page.getByRole("button", { name: "Delete project" }).click()
  await expect(dialog(page)).toBeVisible()
  expect(await movingTime(page)).toBe(0)
})

for (const [demo, opener] of [["counted", "Publish"], ["declared", ""]]) {
  test(\`\${demo}: a press between the work being done and the dialog closing does not do it twice\`, async ({ page }) => {
    await open(page, { c: "confirm", demo })
    if (opener) await page.getByRole("button", { name: opener }).click()
    const yes = page.getByRole("alertdialog").getByRole("button", { name: "Publish" })
    await pressBeforeRedraw(yes)
    await yes.click()
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    await expect(page.getByTestId("runs")).toHaveText("1")
  })
}
`;export{e as default};
