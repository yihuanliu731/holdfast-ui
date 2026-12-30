const e=`import type { Page } from "@playwright/test"
import { expect, hammer, open, settled, test } from "../../tests/helpers"

const scene = { c: "command-menu", demo: "menu" }
const box = (page: Page) => page.getByRole("combobox")
const current = (page: Page) => page.locator("[role=option][aria-selected=true]")
async function start(page: Page) {
  await open(page, scene)
  await page.getByRole("button", { name: "Commands" }).focus()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(box(page)).toBeFocused()
}

test("opens with the shortcut, runs with Enter, and gives the focus back", async ({ page }) => {
  await start(page)
  await page.keyboard.press("ArrowDown")
  await expect(current(page)).toHaveText(/New event/)
  await page.keyboard.type("invite")
  await expect(page.getByRole("option")).toHaveCount(1)
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("invite")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Commands" })).toBeFocused()
})

test("goes into a page and back out with Backspace or Escape, without closing", async ({ page }) => {
  await start(page)
  await page.keyboard.type("switch")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Leave Switch project" })).toBeVisible()
  await expect(box(page)).toHaveValue("")
  await expect(page.getByRole("option").first()).toHaveText(/Harbour site/)
  await page.keyboard.press("Backspace")
  await expect(current(page)).toHaveText(/Switch project/)
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option").first()).toHaveText(/Harbour site/)
  await page.keyboard.press("Escape")
  await expect(page.getByRole("option", { name: /New document/ })).toBeVisible()
  await expect(box(page)).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("a command that takes a moment shows it, and runs only once however often it is pressed", async ({ page }) => {
  await start(page)
  await page.keyboard.type("switch")
  await page.keyboard.press("Enter")
  await page.keyboard.type("tide")
  await expect(page.getByRole("option")).toHaveCount(1)
  // The page is still coming in from the side: the hand would miss it.
  await settled(page)
  await hammer(page, page.getByRole("option"), 4)
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option")).toContainText("Working")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByTestId("log")).toHaveText("tide")
})

test("a command that fails stays where it is, says why, and can be tried again", async ({ page }) => {
  await start(page)
  await page.keyboard.type("sync")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option").first()).toContainText("The server did not answer")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByTestId("log")).toHaveText("sync")
})

test("Enter that ends a word in a Chinese or Japanese keyboard runs nothing", async ({ page }) => {
  await start(page)
  await box(page).evaluate((input) => {
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }))
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", keyCode: 229, bubbles: true, cancelable: true }))
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true }))
  })
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(page.getByTestId("log")).toHaveText("")
})

test("while it searches, the old results stay but cannot be run by mistake", async ({ page }) => {
  await start(page)
  await page.keyboard.type("invite")
  await expect(page.getByRole("option")).toHaveCount(2)
  await box(page).fill("slow")
  await expect(page.getByRole("listbox")).toHaveAttribute("aria-busy", "true")
  await expect(page.getByRole("option").first()).toHaveAttribute("aria-disabled", "true")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("")
  await expect(page.getByRole("listbox")).not.toHaveAttribute("aria-busy")
  await page.keyboard.press("Enter")
  await expect(page.getByTestId("log")).toHaveText("ada:slow")
})

test("a search that failed can be repeated from the list", async ({ page }) => {
  await start(page)
  await page.keyboard.type("offline")
  await expect(page.getByRole("option", { name: "The search failed. Try again" })).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("listbox")).toHaveAttribute("aria-busy", "true")
  await expect(page.getByRole("option", { name: "The search failed. Try again" })).toBeVisible()
})

test("what was used last stands first the next time", async ({ page }) => {
  await start(page)
  await page.keyboard.type("mute")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByRole("option").first()).toHaveText(/Mute notifications/)
  await expect(page.getByRole("option", { name: /Mute notifications/ })).toHaveCount(1)
})

test("anything that can be awaited is run and waited for, also a query that is no promise", async ({ page }) => {
  await open(page, { ...scene, demo: "query" })
  await page.keyboard.press("Tab")
  await box(page).fill("archive")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option")).toContainText("Working")
  await expect(page.getByTestId("log")).toHaveText("asked")
  await expect(page.getByTestId("log")).toHaveText("asked,archived,done")
  // What fails after a while and what fails at once end in the same place.
  for (const [word, why] of [["lock", "The ledger is in use"], ["print", "No printer found"]]) {
    await box(page).fill(word)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("option")).toContainText(why)
  }
  await expect(page.getByTestId("log")).toHaveText("asked,archived,done,asked")
})

test("the shortcut stays with an editor that uses it, and opens one menu where there are two", async ({ page }) => {
  await open(page, { ...scene, demo: "two" })
  const editor = page.getByRole("textbox", { name: "Editor" })
  await editor.focus()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByTestId("linked")).toHaveText("1")
  await expect(editor).toBeFocused()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.getByRole("button", { name: "Shop" }).focus()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByRole("dialog")).toHaveCount(1)
  await expect(page.getByRole("combobox", { name: "Search the shop" })).toBeFocused()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  // The second one was opened by hand: the key closes it, and does not lay the first one over it.
  await page.getByRole("button", { name: "Page" }).click()
  await expect(page.getByRole("combobox", { name: "Search the page" })).toBeFocused()
  await page.keyboard.press("ControlOrMeta+k")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})
`;export{e as default};
